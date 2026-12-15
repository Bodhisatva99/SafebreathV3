import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const FALLBACK_APK_URL =
  'https://github.com/Bodhisatva99/SafebreathV3/releases/latest/download/SafeBreathV3.apk';
const FALLBACK_HTML_URL = 'https://github.com/Bodhisatva99/SafebreathV3/releases';
const LATEST_RELEASE_API =
  'https://api.github.com/repos/Bodhisatva99/SafebreathV3/releases/latest';

interface CachedReleaseMeta {
  tagName: string;
  releaseName: string;
  apkName: string;
  apkUrl: string;
  htmlUrl: string;
  sizeBytes: number;
  sha256: string;
  publishedAt: string | null;
  expiresAt: number;
}

let cachedRelease: CachedReleaseMeta | null = null;

async function resolveLatestReleaseMeta(forceFresh = false): Promise<CachedReleaseMeta> {
  const now = Date.now();
  if (!forceFresh && cachedRelease && cachedRelease.expiresAt > now) {
    return cachedRelease;
  }

  try {
    const metaRes = await fetch(LATEST_RELEASE_API, {
      signal: AbortSignal.timeout(5000),
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'SafeBreath-V3-Web-Server',
      },
    });
    if (metaRes.ok) {
      const json = (await metaRes.json()) as {
        tag_name?: string;
        name?: string;
        html_url?: string;
        published_at?: string;
        assets?: Array<{
          name?: string;
          browser_download_url?: string;
          size?: number;
          digest?: string;
        }>;
      };
      const apkAsset =
        json.assets?.find((a) => a.name?.toLowerCase().endsWith('.apk')) ?? json.assets?.[0];

      const resolved: CachedReleaseMeta = {
        tagName: json.tag_name || 'V3.0.6',
        releaseName: json.name || json.tag_name || 'Safebreath V3.0.6',
        apkName: apkAsset?.name || 'SafeBreathV3.apk',
        apkUrl: apkAsset?.browser_download_url || FALLBACK_APK_URL,
        htmlUrl: json.html_url || FALLBACK_HTML_URL,
        sizeBytes: apkAsset?.size ?? 18794557,
        sha256: apkAsset?.digest?.replace(/^sha256:/i, '') ?? '',
        publishedAt: json.published_at ?? null,
        expiresAt: now + 60_000,
      };
      if (apkAsset?.browser_download_url) {
        cachedRelease = resolved;
      }
      return resolved;
    }
  } catch {
    // Fall back cleanly if GitHub API is unreachable or times out
  }

  return (
    cachedRelease ?? {
      tagName: 'V3.0.6',
      releaseName: 'Safebreath V3.0.6',
      apkName: 'SafeBreathV3.apk',
      apkUrl: FALLBACK_APK_URL,
      htmlUrl: FALLBACK_HTML_URL,
      sizeBytes: 18794557,
      sha256: '46bb55d1e9a4283b1cc1c99623911a9251adb36a28ba82cc0e8c22c7c44a0eca',
      publishedAt: null,
      expiresAt: now + 30_000,
    }
  );
}

async function fetchApkUpstream(url: string, rangeHeader?: string): Promise<globalThis.Response> {
  const controller = new AbortController();
  const connectTimer = setTimeout(() => controller.abort(), 15_000);
  try {
    const headers: Record<string, string> = {
      'User-Agent': 'SafeBreath-V3-Web-Server',
    };
    if (rangeHeader) {
      headers.Range = rangeHeader;
    }
    const upstream = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers,
    });
    clearTimeout(connectTimer);
    return upstream;
  } catch (err) {
    clearTimeout(connectTimer);
    throw err;
  }
}

async function startServer(): Promise<void> {
  const app = express();

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Server-cached GitHub release metadata endpoint to prevent client IP rate-limiting
  app.get('/api/release/latest', async (_req: Request, res: Response) => {
    const meta = await resolveLatestReleaseMeta();
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json(meta);
  });

  // Same-origin APK download proxy so clicks never open a new tab or get blocked by
  // GitHub's X-Frame-Options: deny inside embedded preview iframes.
  app.get('/api/download-apk', async (req: Request, res: Response) => {
    try {
      const rangeHeader = typeof req.headers.range === 'string' ? req.headers.range : undefined;
      let target = await resolveLatestReleaseMeta();
      let upstream: globalThis.Response | null = null;

      try {
        upstream = await fetchApkUpstream(target.apkUrl, rangeHeader);
      } catch {
        upstream = null;
      }

      if (!upstream || !upstream.ok || !upstream.body) {
        // Bust cached metadata and retry directly via GitHub's canonical latest asset redirect
        cachedRelease = null;
        if (target.apkUrl !== FALLBACK_APK_URL) {
          target = await resolveLatestReleaseMeta(true);
          try {
            upstream = await fetchApkUpstream(target.apkUrl, rangeHeader);
          } catch {
            upstream = null;
          }
        }
        if (!upstream || !upstream.ok || !upstream.body) {
          upstream = await fetchApkUpstream(FALLBACK_APK_URL, rangeHeader);
        }
      }

      if (!upstream.ok || !upstream.body) {
        res.status(502).send('Unable to fetch APK release artifact.');
        return;
      }

      const safeFilename = target.apkName.replace(/[^a-zA-Z0-9._-]/g, '') || 'SafeBreathV3.apk';
      const contentLength = upstream.headers.get('content-length');
      const contentRange = upstream.headers.get('content-range');
      const acceptRanges = upstream.headers.get('accept-ranges');

      res.status(upstream.status === 206 ? 206 : 200);
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (acceptRanges) {
        res.setHeader('Accept-Ranges', acceptRanges);
      }
      if (contentRange) {
        res.setHeader('Content-Range', contentRange);
      }
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }

      const nodeStream = Readable.fromWeb(
        upstream.body as unknown as Parameters<typeof Readable.fromWeb>[0]
      );

      if (req.method === 'HEAD') {
        if (!nodeStream.destroyed) {
          nodeStream.destroy();
        }
        res.end();
        return;
      }

      res.on('close', () => {
        if (!res.writableFinished && !nodeStream.destroyed) {
          nodeStream.destroy();
        }
      });

      nodeStream.on('error', () => {
        if (!res.headersSent) {
          res.status(502).end();
        } else {
          res.end();
        }
      });

      nodeStream.pipe(res);
    } catch {
      if (!res.headersSent) {
        res.status(502).send('APK download proxy failed.');
      } else {
        res.end();
      }
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (process.env.npm_lifecycle_event === 'start' && fs.existsSync(distIndex));

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(distIndex);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SafeBreath V3 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
