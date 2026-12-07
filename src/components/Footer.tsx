import React from 'react';
import { NavSection } from '../types';
import { ArrowUpRight } from 'lucide-react';
import { DownloadAppButton } from './DownloadAppButton';
import { SafeBreathLogo } from './SafeBreathLogo';
import { useLatestRelease } from '../lib/useLatestRelease';

interface FooterProps {
  onNavigate: (section: NavSection) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const release = useLatestRelease();
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-300 text-xs py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
        <div className="space-y-4 sm:col-span-2 lg:col-span-1">
          <button
            type="button"
            onClick={() => onNavigate('product')}
            className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/50 rounded-md p-0.5 transition-opacity hover:opacity-85 block cursor-pointer"
            aria-label="SafeBreath Home"
          >
            <SafeBreathLogo width={160} variant="dark" className="w-[152px] h-auto" />
          </button>
          <p className="text-slate-400 text-xs leading-relaxed">
            Connected multi-gas safety and atmospheric telemetry uniting factory-calibrated electrochemical CO sensing, baseline-normalized gas indicators, autonomous local alarms, offline MicroSD archiving, and real-time cloud observability.
          </p>
          <div className="pt-1">
            <DownloadAppButton variant="footer" />
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold text-xs mb-4">
            Hardware Platform
          </h4>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li>
              <button type="button" onClick={() => onNavigate('technology')} className="hover:text-white transition-colors cursor-pointer text-left">
                ZE07-CO Electrochemical Cell
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('technology')} className="hover:text-white transition-colors cursor-pointer text-left">
                MQ-135 VOC Ind. &amp; MQ-6 LPG
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('technology')} className="hover:text-white transition-colors cursor-pointer text-left">
                ESP32 DevKit V1 &amp; Arduino Nano
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('technology')} className="hover:text-white transition-colors cursor-pointer text-left">
                ESP32-CAM &amp; 1-Bit SD_MMC Gateway
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-xs mb-4">
            Safety &amp; Telemetry
          </h4>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li>
              <button type="button" onClick={() => onNavigate('safety')} className="hover:text-white transition-colors cursor-pointer text-left">
                Autonomous Local Safety Loop
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('safety')} className="hover:text-white transition-colors cursor-pointer text-left">
                Hysteresis &amp; Ambient Thresholds
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('data')} className="hover:text-white transition-colors cursor-pointer text-left">
                Live Cloud Telemetry Stream
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('app')} className="hover:text-white transition-colors cursor-pointer text-left">
                Android Companion Client
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-xs mb-4">
            Engineering Tools
          </h4>
          <ul className="space-y-2.5 text-xs text-slate-400">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('simulator')}
                className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>Interactive Logic Simulator</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('technology')} className="hover:text-white transition-colors cursor-pointer text-left">
                F3.0 CAD Schematic &amp; Pinout
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('data')} className="hover:text-white transition-colors cursor-pointer text-left">
                Historical Sensor Logs
              </button>
            </li>
            <li>
              <a
                href={release.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white inline-flex items-center gap-1 transition-colors"
              >
                <span>Android APK Releases ({release.tagName})</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-slate-800 space-y-3 text-[11px] text-slate-400">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            Copyright © {new Date().getFullYear()} SafeBreath Atmospheric Safety Systems · Firmware F3.0.
          </div>
          <div className="font-mono text-slate-400">
            CO · VOC Ind. · LPG · DHT22 · 1.3&quot; ST7789 · 5x TTP223
          </div>
        </div>
        <p className="text-[10.5px] leading-relaxed text-slate-500">
          Operational Notice: SafeBreath V3 is an early-warning environmental telemetry unit. Always follow emergency ventilation and gas shutoff procedures when hazardous concentrations are detected, and verify periodic sensor calibration against manufacturer specifications.
        </p>
      </div>
    </footer>
  );
};
