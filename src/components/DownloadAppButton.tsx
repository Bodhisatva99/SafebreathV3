import React, { useState, useEffect, useRef } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { useLatestRelease } from '../lib/useLatestRelease';
import { downloadApkInPage } from '../lib/downloadHelper';

interface DownloadAppButtonProps {
  variant?: 'hero' | 'header' | 'mobile-nav' | 'card' | 'footer' | 'inline';
  className?: string;
}

export const DownloadAppButton: React.FC<DownloadAppButtonProps> = ({
  variant = 'hero',
  className = '',
}) => {
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const release = useLatestRelease();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleDownloadClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (downloading) return;

    setDownloading(true);
    setProgress(null);
    if (timerRef.current) clearTimeout(timerRef.current);

    await downloadApkInPage(release.apkUrl, release.apkName, (pct) => {
      if (mountedRef.current) setProgress(pct);
    });

    if (mountedRef.current) {
      timerRef.current = setTimeout(() => {
        if (mountedRef.current) {
          setDownloading(false);
          setProgress(null);
        }
      }, 1200);
    }
  };

  const downloadingLabel =
    progress !== null && progress > 0 && progress < 100
      ? `Downloading ${progress}%…`
      : 'Downloading…';

  // Same-origin /api/download-apk verified via fetch->Blob with automatic fallback to
  // release.apkUrl, preventing iframe cookie/header issues and never navigating away.
  const sharedAnchorProps = {
    href: '/api/download-apk',
    download: release.apkName,
    onClick: handleDownloadClick,
    title: `Download ${release.apkName} (${release.tagName} · ${release.sizeLabel})`,
    'aria-label': `Download SafeBreath Android APK ${release.tagName}`,
  };

  if (variant === 'header') {
    return (
      <a
        {...sharedAnchorProps}
        className={`hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-white transition-colors text-xs font-semibold shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 min-h-[36px] cursor-pointer ${className}`}
      >
        {downloading ? (
          <Loader2 className="w-3.5 h-3.5 text-emerald-400 animate-spin shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 text-white shrink-0" />
        )}
        <span>{downloading ? downloadingLabel : 'Download App'}</span>
      </a>
    );
  }

  if (variant === 'mobile-nav') {
    return (
      <a
        {...sharedAnchorProps}
        className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-slate-950 hover:bg-slate-800 text-white font-semibold text-sm transition-colors min-h-[44px] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 cursor-pointer ${className}`}
      >
        {downloading ? (
          <Loader2 className="w-4 h-4 text-emerald-400 animate-spin shrink-0" />
        ) : (
          <Download className="w-4 h-4 shrink-0" />
        )}
        <span>{downloading ? downloadingLabel : `Download Android APK (${release.tagName})`}</span>
      </a>
    );
  }

  if (variant === 'card') {
    return (
      <a
        {...sharedAnchorProps}
        className={`inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-slate-950 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm transition-colors min-h-[44px] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 cursor-pointer ${className}`}
      >
        {downloading ? (
          <Loader2 className="w-4 h-4 text-emerald-400 animate-spin shrink-0" />
        ) : (
          <Download className="w-4 h-4 text-white shrink-0" />
        )}
        <span>
          {downloading
            ? downloadingLabel
            : `Download APK (${release.tagName} · ${release.sizeLabel})`}
        </span>
      </a>
    );
  }

  if (variant === 'footer') {
    return (
      <a
        {...sharedAnchorProps}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-200 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 cursor-pointer ${className}`}
      >
        {downloading ? (
          <Loader2 className="w-3.5 h-3.5 text-emerald-700 animate-spin shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 text-slate-950 shrink-0" />
        )}
        <span>{downloading ? downloadingLabel : `Download APK (${release.tagName})`}</span>
      </a>
    );
  }

  if (variant === 'inline') {
    return (
      <a
        {...sharedAnchorProps}
        className={`inline-flex items-center gap-2 text-emerald-700 hover:text-emerald-800 font-semibold text-xs transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 rounded cursor-pointer ${className}`}
      >
        {downloading ? (
          <Loader2 className="w-3.5 h-3.5 text-emerald-700 animate-spin shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{downloading ? downloadingLabel : `Download SafeBreath APK (${release.tagName})`}</span>
      </a>
    );
  }

  // Default: 'hero'
  return (
    <a
      {...sharedAnchorProps}
      className={`px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors shadow-xs flex items-center justify-center gap-2 group whitespace-nowrap min-h-[46px] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 cursor-pointer ${className}`}
    >
      {downloading ? (
        <Loader2 className="w-4 h-4 text-white animate-spin shrink-0" />
      ) : (
        <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform shrink-0" />
      )}
      <span>{downloading ? downloadingLabel : `Download Android App`}</span>
    </a>
  );
};
