import { useState, useEffect } from 'react';
import { APP_DOWNLOAD_URL } from './supabase';

export interface ReleaseInfo {
  tagName: string;
  releaseName: string;
  apkName: string;
  apkUrl: string;
  htmlUrl: string;
  sizeBytes: number;
  sizeLabel: string;
  sha256Short: string;
  publishedDate: string;
  isLiveFetched: boolean;
}

const DEFAULT_RELEASE: ReleaseInfo = {
  tagName: 'V3.0.6',
  releaseName: 'Safebreath V3.0.6',
  apkName: 'SafeBreathV3.apk',
  apkUrl: APP_DOWNLOAD_URL,
  htmlUrl: 'https://github.com/Bodhisatva99/SafebreathV3/releases',
  sizeBytes: 18794557,
  sizeLabel: '17.9 MB',
  sha256Short: '46bb55d1…a0eca',
  publishedDate: 'Dec 15, 2026',
  isLiveFetched: false,
};

let cachedRelease: ReleaseInfo | null = null;
let inflightPromise: Promise<ReleaseInfo> | null = null;

function formatBytesToMb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '17.9 MB';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function fetchLatestReleaseOnce(): Promise<ReleaseInfo> {
  if (cachedRelease) return cachedRelease;
  if (inflightPromise) return inflightPromise;

  inflightPromise = (async () => {
    try {
      const serverRes = await fetch('/api/release/latest');
      const contentType = serverRes.headers.get('content-type') || '';
      if (serverRes.ok && contentType.includes('application/json')) {
        const meta = (await serverRes.json()) as {
          tagName?: string;
          releaseName?: string;
          apkName?: string;
          apkUrl?: string;
          htmlUrl?: string;
          sizeBytes?: number;
          sha256?: string;
          publishedAt?: string | null;
        };
        const sizeBytes = meta.sizeBytes ?? DEFAULT_RELEASE.sizeBytes;
        const rawDigest = meta.sha256 ?? '';
        const sha256Short =
          rawDigest.length >= 14
            ? `${rawDigest.slice(0, 8)}…${rawDigest.slice(-5)}`
            : DEFAULT_RELEASE.sha256Short;
        const publishedDate = meta.publishedAt
          ? new Date(meta.publishedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })
          : DEFAULT_RELEASE.publishedDate;

        const resolved: ReleaseInfo = {
          tagName: meta.tagName || DEFAULT_RELEASE.tagName,
          releaseName: meta.releaseName || DEFAULT_RELEASE.releaseName,
          apkName: meta.apkName || DEFAULT_RELEASE.apkName,
          apkUrl: meta.apkUrl || APP_DOWNLOAD_URL,
          htmlUrl: meta.htmlUrl || DEFAULT_RELEASE.htmlUrl,
          sizeBytes,
          sizeLabel: formatBytesToMb(sizeBytes),
          sha256Short,
          publishedDate,
          isLiveFetched: true,
        };
        cachedRelease = resolved;
        return resolved;
      }

      const res = await fetch(
        'https://api.github.com/repos/Bodhisatva99/SafebreathV3/releases/latest',
        {
          headers: {
            Accept: 'application/vnd.github+json',
          },
        }
      );

      if (!res.ok) {
        return DEFAULT_RELEASE;
      }

      const json = (await res.json()) as {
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

      const rawDigest = apkAsset?.digest?.replace(/^sha256:/i, '') ?? '';
      const sha256Short =
        rawDigest.length >= 14
          ? `${rawDigest.slice(0, 8)}…${rawDigest.slice(-5)}`
          : DEFAULT_RELEASE.sha256Short;

      const sizeBytes = apkAsset?.size ?? DEFAULT_RELEASE.sizeBytes;
      const publishedDate = json.published_at
        ? new Date(json.published_at).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
        : DEFAULT_RELEASE.publishedDate;

      const resolved: ReleaseInfo = {
        tagName: json.tag_name || DEFAULT_RELEASE.tagName,
        releaseName: json.name || json.tag_name || DEFAULT_RELEASE.releaseName,
        apkName: apkAsset?.name || DEFAULT_RELEASE.apkName,
        apkUrl: apkAsset?.browser_download_url || APP_DOWNLOAD_URL,
        htmlUrl: json.html_url || DEFAULT_RELEASE.htmlUrl,
        sizeBytes,
        sizeLabel: formatBytesToMb(sizeBytes),
        sha256Short,
        publishedDate,
        isLiveFetched: true,
      };

      cachedRelease = resolved;
      return resolved;
    } catch {
      return DEFAULT_RELEASE;
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}

export function useLatestRelease(): ReleaseInfo {
  const [release, setRelease] = useState<ReleaseInfo>(() => cachedRelease ?? DEFAULT_RELEASE);

  useEffect(() => {
    let active = true;
    if (!cachedRelease) {
      fetchLatestReleaseOnce().then((info) => {
        if (active) setRelease(info);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  return release;
}
