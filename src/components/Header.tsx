import React, { useState, useEffect } from 'react';
import { NavSection } from '../types';
import { Play, Menu, X } from 'lucide-react';
import { DownloadAppButton } from './DownloadAppButton';
import { SafeBreathLogo } from './SafeBreathLogo';

interface HeaderProps {
  currentSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentSection, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const primaryNav: { id: NavSection; label: string }[] = [
    { id: 'technology', label: 'Hardware' },
    { id: 'data', label: 'Telemetry' },
    { id: 'safety', label: 'Safety' },
    { id: 'app', label: 'Mobile App' },
    { id: 'simulator', label: 'Simulator' },
  ];

  const handleNavClick = (section: NavSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-xl border-b border-slate-200 text-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Identity */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('product')}
            className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 rounded-md py-1 transition-opacity hover:opacity-80 cursor-pointer whitespace-nowrap shrink-0"
            aria-label="SafeBreath Home"
          >
            <SafeBreathLogo variant="light" showSubtitle={false} className="w-[144px] sm:w-[152px] h-auto" />
          </button>
        </div>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8 h-16 text-[13px] font-medium text-slate-600">
          {primaryNav.map((link) => {
            const isActive = currentSection === link.id;
            return (
              <button
                type="button"
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`h-full px-1 inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 whitespace-nowrap shrink-0 transition-colors relative hover:text-slate-950 cursor-pointer ${
                  isActive ? 'text-slate-950 font-semibold' : 'text-slate-600'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-[2px] bg-emerald-700" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <DownloadAppButton variant="header" />

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-950 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden fixed inset-0 top-16 bg-slate-950/20 backdrop-blur-[1px] z-40"
          />
          <div className="lg:hidden relative z-50 bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-1.5 shadow-xl">
            <button
              type="button"
              onClick={() => handleNavClick('product')}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors min-h-[44px] flex items-center justify-between cursor-pointer ${
                currentSection === 'product'
                  ? 'bg-slate-100 text-slate-950 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>Overview</span>
              <span className="text-xs text-slate-400">Top</span>
            </button>

            {primaryNav.map((link) => (
              <button
                type="button"
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors min-h-[44px] flex items-center justify-between cursor-pointer ${
                  currentSection === link.id
                    ? 'bg-slate-100 text-slate-950 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{link.label}</span>
                <span className="text-xs text-slate-400">Section</span>
              </button>
            ))}

            <div className="pt-3 space-y-2.5 border-t border-slate-200">
              <DownloadAppButton variant="mobile-nav" />

              <button
                type="button"
                onClick={() => handleNavClick('simulator')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-slate-100 text-slate-950 font-semibold text-sm hover:bg-slate-200 transition-colors min-h-[44px] cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current text-emerald-700 shrink-0" />
                <span>Open Logic Simulator</span>
              </button>
            </div>
          </div>
        </>
      )}
    </header>
  );
};
