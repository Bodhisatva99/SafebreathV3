/**
 * Triggers a local file download from in-memory text (CSV, JSON, etc.)
 * safely across standalone tabs and embedded preview iframes.
 * Revocation is deferred so browsers finish reading the Blob before cleanup.
 */
export function triggerTextDownload(
  filename: string,
  content: string,
  mimeType: string
): boolean {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();

    window.setTimeout(() => {
      if (link.parentNode) {
        link.parentNode.removeChild(link);
      }
    }, 150);

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 15_000);

    return true;
  } catch {
    return false;
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function triggerDirectAnchorDownload(url: string, filename: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    if (link.parentNode) {
      link.parentNode.removeChild(link);
    }
  }, 200);
}

/**
 * Downloads the APK via same-origin /api/download-apk into an in-memory Blob
 * so iframe credentials, Content-Type, and ZIP/APK magic bytes ('PK') are
 * verified before triggering the browser Save dialog — preventing Chrome's
 * "File wasn't available on site" error without redirecting the page.
 * Automatically falls back to the direct GitHub asset URL if the proxy route
 * is unavailable (e.g. static hosting or transient proxy error).
 */
export async function downloadApkInPage(
  fallbackGithubUrl: string,
  filename: string,
  onProgress?: (percent: number | null) => void
): Promise<void> {
  try {
    const res = await fetch('/api/download-apk', {
      credentials: 'same-origin',
      cache: 'no-store',
    });

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!res.ok || contentType.includes('text/html') || !res.body) {
      triggerDirectAnchorDownload(fallbackGithubUrl, filename);
      return;
    }

    const total = Number(res.headers.get('content-length') || '0');
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        received += value.byteLength;
        if (onProgress) {
          onProgress(total > 0 ? Math.min(99, Math.round((received / total) * 100)) : null);
        }
      }
    }

    if (received < 100_000 || chunks.length === 0) {
      triggerDirectAnchorDownload(fallbackGithubUrl, filename);
      return;
    }

    const firstChunk = chunks[0];
    if (firstChunk.length >= 2 && (firstChunk[0] !== 0x50 || firstChunk[1] !== 0x4b)) {
      triggerDirectAnchorDownload(fallbackGithubUrl, filename);
      return;
    }

    const blobParts: BlobPart[] = chunks.map((chunk) => new Uint8Array(chunk));
    const blob = new Blob(blobParts, { type: 'application/vnd.android.package-archive' });
    const blobUrl = URL.createObjectURL(blob);

    if (onProgress) onProgress(100);
    triggerDirectAnchorDownload(blobUrl, filename);

    window.setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 30_000);
  } catch {
    triggerDirectAnchorDownload(fallbackGithubUrl, filename);
  }
}

