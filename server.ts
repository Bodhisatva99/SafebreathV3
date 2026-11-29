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
const LATEST_RELEASE_API =
  'https://api.github.com/repos/Bodhisatva99/SafebreathV3/releases/latest';

interface CachedApkTarget {
  url: string;
  filename: string;
  expiresAt: number;
}

let cachedTarget: CachedApkTarget | null = null;

async function resolveLatestApkTarget(): Promise<{ url: string; filename: string }> {
  const now = Date.now();
  if (cachedTarget && cachedTarget.expiresAt > now) {
    return { url: cachedTarget.url, filename: cachedTarget.filename };
  }

  try {
    const metaRes = await fetch(LATEST_RELEASE_API, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'SafeBreath-V3-Web-Server',
      },
    });
    if (metaRes.ok) {
      const json = (await metaRes.json()) as {
        assets?: Array<{ name?: string; browser_download_url?: string }>;
      };
      const apkAsset =
        json.assets?.find((a) => a.name?.toLowerCase().endsWith('.apk')) ?? json.assets?.[0];
      if (apkAsset?.browser_download_url) {
        const target = {
          url: apkAsset.browser_download_url,
          filename: apkAsset.name || 'SafeBreathV3.apk',
        };
        cachedTarget = { ...target, expiresAt: now + 60_000 };
        return target;
      }
    }
  } catch {
    // Fall back to canonical latest GitHub release asset path
  }

  return { url: FALLBACK_APK_URL, filename: 'SafeBreathV3.apk' };
}

async function startServer(): Promise<void> {
  const app = express();

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Same-origin APK download proxy so clicks never open a new tab or get blocked by
  // GitHub's X-Frame-Options: deny inside embedded preview iframes.
  app.get('/api/download-apk', async (req: Request, res: Response) => {
    try {
      const target = await resolveLatestApkTarget();
      const upstream = await fetch(target.url, {
        redirect: 'follow',
        headers: {
          'User-Agent': 'SafeBreath-V3-Web-Server',
        },
      });

      if (!upstream.ok || !upstream.body) {
        res.status(502).send('Unable to fetch APK release artifact.');
        return;
      }

      const safeFilename = target.filename.replace(/[^a-zA-Z0-9._-]/g, '') || 'SafeBreathV3.apk';
      const contentLength = upstream.headers.get('content-length');

      res.status(200);
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }

      const nodeStream = Readable.fromWeb(
        upstream.body as unknown as Parameters<typeof Readable.fromWeb>[0]
      );

      req.on('close', () => {
        if (!nodeStream.destroyed) {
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
