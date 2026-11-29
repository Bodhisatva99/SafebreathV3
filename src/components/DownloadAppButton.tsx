import React, { useState, useEffect, useRef } from 'react';
import { Download, CheckCircle2 } from 'lucide-react';
import { APP_DOWNLOAD_URL } from '../lib/supabase';

interface DownloadAppButtonProps {
  variant?: 'hero' | 'header' | 'mobile-nav' | 'card' | 'footer' | 'inline';
  className?: string;
}

export const DownloadAppButton: React.FC<DownloadAppButtonProps> = ({
  variant = 'hero',
  className = '',
}) => {
  const [downloading, setDownloading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const downloadUrl =
    APP_DOWNLOAD_URL ||
    'https://github.com/Bodhisatva99/SafebreathV3/releases/latest/download/SafeBreathV3.apk';

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleDownloadClick = () => {
    setDownloading(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDownloading(false), 3000);
  };

  const sharedAnchorProps = {
    href: downloadUrl,
    download: 'SafeBreathV3.apk',
    target: '_blank',
    rel: 'noopener noreferrer',
    onClick: handleDownloadClick,
    title: 'Download SafeBreath V3 for Android (APK)',
    'aria-label': 'Download SafeBreath V3 for Android (APK)',
  };

  if (variant === 'header') {
    return (
      <a
        {...sharedAnchorProps}
        className={`hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1D1D1F] hover:bg-black text-white transition-colors text-xs font-semibold shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 min-h-[36px] cursor-pointer ${className}`}
      >
        {downloading ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 text-white shrink-0" />
        )}
        <span>{downloading ? 'Starting Download...' : 'Download App'}</span>
      </a>
    );
  }

  if (variant === 'mobile-nav') {
    return (
      <a
        {...sharedAnchorProps}
        className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-[#1D1D1F] hover:bg-black text-white font-semibold text-sm transition-colors min-h-[44px] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 cursor-pointer ${className}`}
      >
        {downloading ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        ) : (
          <Download className="w-4 h-4 shrink-0" />
        )}
        <span>{downloading ? 'Starting APK Download...' : 'Download Android App (APK)'}</span>
      </a>
    );
  }

  if (variant === 'card') {
    return (
      <a
        {...sharedAnchorProps}
        className={`inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-[#1D1D1F] hover:bg-black text-white font-semibold text-xs sm:text-sm transition-colors min-h-[46px] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 cursor-pointer ${className}`}
      >
        {downloading ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        ) : (
          <Download className="w-4 h-4 text-white shrink-0" />
        )}
        <span>{downloading ? 'Starting APK Download...' : 'Download SafeBreath for Android'}</span>
      </a>
    );
  }

  if (variant === 'footer') {
    return (
      <a
        {...sharedAnchorProps}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1D1D1F] hover:bg-black text-white text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 cursor-pointer ${className}`}
      >
        {downloading ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 text-white shrink-0" />
        )}
        <span>{downloading ? 'Starting APK Download...' : 'Download Android App (APK)'}</span>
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
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{downloading ? 'Starting APK Download...' : 'Download SafeBreath for Android (APK)'}</span>
      </a>
    );
  }

  // Default: 'hero'
  return (
    <a
      {...sharedAnchorProps}
      className={`px-7 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-all shadow-sm flex items-center justify-center gap-2.5 group whitespace-nowrap min-h-[48px] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 cursor-pointer ${className}`}
    >
      {downloading ? (
        <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
      ) : (
        <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform shrink-0" />
      )}
      <span>{downloading ? 'Starting APK Download...' : 'Download Android App'}</span>
    </a>
  );
};
