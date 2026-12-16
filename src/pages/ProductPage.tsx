import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { NavSection } from '../types';
import {
  ArrowRight,
  Play,
  Cpu,
  Volume2,
  HardDrive,
  RefreshCw,
  FileDown,
  Check,
  ExternalLink,
  Flame,
  WifiOff,
  FlaskConical,
} from 'lucide-react';
import { triggerTextDownload } from '../lib/downloadHelper';
import { useLiveTelemetry } from '../lib/useLiveTelemetry';
import { useLatestRelease } from '../lib/useLatestRelease';
import {
  SHARED_THRESHOLDS,
  evaluateTelemetrySafety,
} from '../lib/safetyConfig';
import {
  SYSTEM_SPECS,
  ENDURANCE_BENCHMARK,
  ECONOMICS_SUMMARY,
  BILL_OF_MATERIALS,
  HARDWARE_PINS,
} from '../data/hardwareData';
import { DownloadAppButton } from '../components/DownloadAppButton';
import { SafeBreathShieldSymbol } from '../components/SafeBreathLogo';
import { CircuitDiagramViewer } from '../components/CircuitDiagramViewer';
import { LiveTelemetryExperience } from '../components/LiveTelemetryExperience';
import { InteractiveHardwareExplorer } from '../components/InteractiveHardwareExplorer';
import { InteractiveSystemArchitecture } from '../components/InteractiveSystemArchitecture';
import { LocalSafetySection } from '../components/LocalSafetySection';
import { SafetyStateEngine } from '../components/SafetyStateEngine';
import { DataHistorySection } from '../components/DataHistorySection';
import { EcosystemSection } from '../components/EcosystemSection';
import { TechnicalSpecsSection } from '../components/TechnicalSpecsSection';
import { ValidationReadinessSection } from '../components/ValidationReadinessSection';
import { PrecisionHardwareSimulator } from '../components/PrecisionHardwareSimulator';
import { WhyItMattersSection } from '../components/WhyItMattersSection';
import { HardwareEnclosureBlueprint } from '../components/HardwareEnclosureBlueprint';

interface ProductPageProps {
  onNavigate: (section: NavSection) => void;
}

export const ProductPage: React.FC<ProductPageProps> = ({ onNavigate }) => {
  const telemetry = useLiveTelemetry();
  const release = useLatestRelease();
  const {
    currentLog: liveReading,
    isLoading,
    isRefreshing,
    lastFetchedAt,
    cloudCreatedAt,
    hasTrueSampleTimestamp,
    isRealtimeConnected,
    error: telemetryError,
    refresh,
  } = telemetry;

  const [engineeringTab, setEngineeringTab] = useState<'explorer' | 'pipeline' | 'circuit'>('explorer');
  const [dataTab, setDataTab] = useState<'live' | 'history'>('live');
  const [exportedSpec, setExportedSpec] = useState<boolean>(false);

  const safety = evaluateTelemetrySafety(liveReading, { checkCloudAge: true });
  const cloudClock = cloudCreatedAt ? cloudCreatedAt.toLocaleTimeString() : '—';
  const heroFetchClock = lastFetchedAt ? lastFetchedAt.toLocaleTimeString() : 'Syncing…';

  const getDarkStatusClasses = () => {
    switch (safety.status) {
      case 'NORMAL':
        return 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60';
      case 'WARNING':
      case 'STALE':
      case 'UNKNOWN':
        return 'bg-amber-950/70 text-amber-300 border-amber-700/60';
      case 'DANGER':
      case 'SENSOR FAULT':
        return 'bg-rose-950/70 text-rose-300 border-rose-700/60';
    }
  };

  const statusGlyph = !liveReading
    ? '○'
    : safety.status === 'DANGER' || safety.status === 'SENSOR FAULT'
    ? '✖'
    : safety.status === 'WARNING' || safety.status === 'STALE' || safety.status === 'UNKNOWN'
    ? '▲'
    : '●';

  const renderHeroValue = (val: number | undefined, isValid?: boolean) => {
    if (isLoading && !liveReading) {
      return <span className="inline-block h-7 w-14 rounded-md bg-slate-800 animate-pulse align-middle" />;
    }
    if (liveReading && isValid === false) {
      return <span className="text-rose-400 text-base sm:text-lg font-bold">FAULT</span>;
    }
    if (val === undefined || val === null || !Number.isFinite(val)) {
      return <span className="text-slate-500">—</span>;
    }
    return (
      <span className={liveReading && isValid !== true ? 'text-amber-300' : 'text-white'}>
        {val}
      </span>
    );
  };

  const renderRadialGauge = (
    val: number | undefined,
    maxScale: number,
    warn: number,
    danger: number,
    isValid?: boolean
  ) => {
    const num = typeof val === 'number' && Number.isFinite(val) && isValid !== false ? val : 0;
    const clampedRatio = Math.min(1, Math.max(0, num / maxScale));
    const warnAngle = Math.min(1, Math.max(0, warn / maxScale)) * Math.PI;
    const dangerAngle = Math.min(1, Math.max(0, danger / maxScale)) * Math.PI;

    const strokeColor =
      isValid === false || num > danger
        ? '#f43f5e'
        : num > warn
        ? '#f59e0b'
        : '#10b981';

    const cx = 56;
    const cy = 50;
    const r = 38;
    const arcLen = Math.PI * r;
    const dashOffset = arcLen * (1 - clampedRatio);

    const tickCoord = (rad: number, radiusOffset: number) => {
      const a = Math.PI - rad;
      return {
        x: cx + (r + radiusOffset) * Math.cos(a),
        y: cy - (r + radiusOffset) * Math.sin(a),
      };
    };

    const wIn = tickCoord(warnAngle, -3);
    const wOut = tickCoord(warnAngle, 4);
    const dIn = tickCoord(dangerAngle, -3);
    const dOut = tickCoord(dangerAngle, 4);

    return (
      <svg
        viewBox="0 0 112 56"
        className="w-full h-11 mt-1.5 overflow-visible"
        aria-hidden="true"
      >
        {/* Background track */}
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#1e293b"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {/* Active calibrated fill arc */}
        <motion.path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={strokeColor}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={arcLen}
          initial={{ strokeDashoffset: arcLen }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        />
        {/* Warn & Danger threshold ticks */}
        <line
          x1={wIn.x}
          y1={wIn.y}
          x2={wOut.x}
          y2={wOut.y}
          stroke="#f59e0b"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1={dIn.x}
          y1={dIn.y}
          x2={dOut.x}
          y2={dOut.y}
          stroke="#f43f5e"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  };

  const downloadJsonSpec = (filename: string, payload: unknown) => {
    if (triggerTextDownload(filename, JSON.stringify(payload, null, 2), 'application/json')) {
      setExportedSpec(true);
      window.setTimeout(() => setExportedSpec(false), 2500);
    }
  };

  return (
    <div className="w-full overflow-x-hidden bg-white text-slate-950">
      {/* BAND 1: Flagship Dark Obsidian Instrument Hero + Live Node Console */}
      <section className="relative bg-[#0B0F14] text-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden border-b border-slate-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_78%_18%,rgba(16,185,129,0.14),transparent_58%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.04)_1px,transparent_1px)] bg-[size:64px_64px]"
        />
        {/* Subtle Precision Instrument Rings Behind Hero Console */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 600"
          className="pointer-events-none hidden lg:block absolute -right-20 -top-24 w-[620px] h-[620px] opacity-[0.18]"
        >
          <circle cx="300" cy="300" r="260" fill="none" stroke="#10b981" strokeWidth="0.75" strokeDasharray="4 8" />
          <circle cx="300" cy="300" r="205" fill="none" stroke="#334155" strokeWidth="0.75" />
          <circle cx="300" cy="300" r="145" fill="none" stroke="#1e293b" strokeWidth="0.75" strokeDasharray="2 6" />
          <line x1="300" y1="20" x2="300" y2="580" stroke="#1e293b" strokeWidth="0.75" />
          <line x1="20" y1="300" x2="580" y2="300" stroke="#1e293b" strokeWidth="0.75" />
        </svg>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Headline & Clear Primary Action */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="flex items-center gap-2.5 text-xs font-sans font-semibold text-emerald-400">
                <SafeBreathShieldSymbol size={18} />
                <span>SafeBreath V3 · Firmware f3.0rev4.0</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-[-0.03em] leading-[1.06] text-white text-balance">
                Autonomous multi-gas detection. Built for edge reliability.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Portable multi-channel atmospheric monitor uniting electrochemical CO sensing (ZE07-CO), 32-sample averaged VOC and LPG indicators (MQ-135, MQ-6), and DHT22 climate compensation across three controllers with a 1.3&quot; ST7789 IPS UI, 5× TTP223 touch keys, 1-bit SD_MMC black-box logging, and 1S4P IP5310 battery power.
              </p>

              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center gap-3.5">
                  <DownloadAppButton variant="hero" />

                  <button
                    type="button"
                    onClick={() => onNavigate('data')}
                    className="px-5 py-3 rounded-lg bg-[#111822] hover:bg-slate-800 text-white font-semibold text-sm border border-slate-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap min-h-[46px] cursor-pointer"
                  >
                    <span>Explore Live Telemetry</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('simulator')}
                    className="px-2 py-2 text-slate-300 hover:text-white font-medium text-sm transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current text-emerald-400 shrink-0" />
                    <span>Logic Simulator</span>
                  </button>
                </div>

                <div className="text-xs font-mono text-slate-400">
                  Android client {release.tagName} · {release.sizeLabel} · Direct signed APK
                </div>
              </div>
            </motion.div>

            {/* Right Real-Time Live Node Instrument Console */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05, ease: 'easeOut' }}
              className="lg:col-span-6"
            >
              <div className="bg-[#111822] rounded-xl border border-slate-800 p-5 sm:p-6 space-y-5">
                {/* Instrument Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <SafeBreathShieldSymbol size={22} />
                    <div>
                      <div className="text-xs font-semibold text-white">
                        SafeBreath Live Node {liveReading?.device_id ? `(${liveReading.device_id})` : ''}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {liveReading
                          ? `#${liveReading.id} · ${hasTrueSampleTimestamp ? 'Sampled' : 'Cloud'} ${cloudClock} · Fetch ${heroFetchClock}`
                          : isLoading
                          ? 'Connecting to public.sensor_logs…'
                          : telemetryError
                          ? 'Telemetry unavailable'
                          : 'Awaiting telemetry'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={refresh}
                      disabled={isLoading || isRefreshing}
                      className="p-2 rounded-lg bg-[#0B0F14] hover:bg-slate-800 text-slate-300 border border-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
                      aria-label="Refresh live hero readings"
                      title="Refresh live readings"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoading || isRefreshing ? 'animate-spin' : ''}`} />
                    </button>

                    <span
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border whitespace-nowrap ${
                        isLoading && !liveReading
                          ? 'bg-[#0B0F14] text-slate-400 border-slate-700'
                          : !liveReading
                          ? 'bg-[#0B0F14] text-slate-400 border-slate-700'
                          : getDarkStatusClasses()
                      }`}
                    >
                      {isLoading && !liveReading
                        ? '○ Syncing…'
                        : !liveReading
                        ? '○ No Signal'
                        : safety.status === 'NORMAL'
                        ? isRealtimeConnected
                          ? '● Live: Normal'
                          : '● Verified Normal'
                        : `${statusGlyph} ${safety.badgeText}`}
                    </span>
                  </div>
                </div>

                {/* Non-normal diagnostic notice if stale, fault, unknown, warning, or danger */}
                {!isLoading && liveReading && safety.status !== 'NORMAL' && (
                  <div
                    className={`rounded-lg px-3.5 py-2 text-[11px] font-mono border ${
                      safety.status === 'DANGER' || safety.status === 'SENSOR FAULT'
                        ? 'bg-rose-950/60 border-rose-800 text-rose-200'
                        : 'bg-amber-950/60 border-amber-800 text-amber-200'
                    }`}
                  >
                    <span className="font-bold">{safety.headline}:</span> {safety.reason}
                  </div>
                )}

                {/* Live 3 Primary Gas Readouts with Calibrated Radial Micro-Gauges */}
                <div className="grid grid-cols-3 gap-px bg-slate-800 rounded-lg border border-slate-800 overflow-hidden">
                  <div className="bg-[#0B0F14] p-3.5 sm:p-4">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>CO</span>
                      <span>ZE07</span>
                    </div>
                    {renderRadialGauge(
                      liveReading?.co_ppm,
                      120,
                      SHARED_THRESHOLDS.co.warnEnter,
                      SHARED_THRESHOLDS.co.dangerEnter,
                      liveReading?.co_valid
                    )}
                    <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums mt-0.5 text-center">
                      {renderHeroValue(liveReading?.co_ppm, liveReading?.co_valid)}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 text-center">ppm · warn 35</div>
                  </div>

                  <div className="bg-[#0B0F14] p-3.5 sm:p-4">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>VOC Ind.</span>
                      <span>MQ-135</span>
                    </div>
                    {renderRadialGauge(
                      liveReading?.voc_ppm,
                      SHARED_THRESHOLDS.voc.maxScale,
                      SHARED_THRESHOLDS.voc.warnEnter,
                      SHARED_THRESHOLDS.voc.dangerEnter,
                      liveReading?.voc_valid
                    )}
                    <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums mt-0.5 text-center">
                      {renderHeroValue(liveReading?.voc_ppm, liveReading?.voc_valid)}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 text-center">idx · warn 200</div>
                  </div>

                  <div className="bg-[#0B0F14] p-3.5 sm:p-4">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>LPG</span>
                      <span>MQ-6</span>
                    </div>
                    {renderRadialGauge(
                      liveReading?.lpg_ppm,
                      SHARED_THRESHOLDS.lpg.maxScale,
                      SHARED_THRESHOLDS.lpg.warnEnter,
                      SHARED_THRESHOLDS.lpg.dangerEnter,
                      liveReading?.lpg_valid
                    )}
                    <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums mt-0.5 text-center">
                      {renderHeroValue(liveReading?.lpg_ppm, liveReading?.lpg_valid)}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 text-center">ppm · warn 500</div>
                  </div>
                </div>

                {/* Climate Summary & Hardware Topology Link */}
                <div className="pt-3.5 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] font-mono">
                  <div className="flex items-center gap-4 text-slate-400 tabular-nums">
                    <span>
                      DHT22 Ambient:{' '}
                      <strong
                        className={
                          liveReading?.dht_valid === false
                            ? 'text-rose-400'
                            : liveReading && liveReading.dht_valid !== true
                            ? 'text-amber-300'
                            : 'text-white'
                        }
                      >
                        {isLoading && !liveReading
                          ? '—'
                          : liveReading
                          ? liveReading.dht_valid === false
                            ? 'Fault'
                            : `${liveReading.temp} °C`
                          : '— °C'}
                      </strong>
                    </span>
                    <span className="text-slate-700" aria-hidden="true">·</span>
                    <span>
                      RH:{' '}
                      <strong
                        className={
                          liveReading?.dht_valid === false
                            ? 'text-rose-400'
                            : liveReading && liveReading.dht_valid !== true
                            ? 'text-amber-300'
                            : 'text-white'
                        }
                      >
                        {isLoading && !liveReading
                          ? '—'
                          : liveReading
                          ? liveReading.dht_valid === false
                            ? 'Fault'
                            : `${liveReading.hum} %`
                          : '— %'}
                      </strong>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('pinout');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                      else onNavigate('technology');
                    }}
                    className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
                  >
                    <span>f3.0rev4.0 Pinout &amp; CAD</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Animated 3-Node Architecture Hairline Conduit */}
                <div className="space-y-1.5">
                  <svg viewBox="0 0 420 14" className="hidden sm:block w-full h-3.5" aria-hidden="true">
                    <line x1="70" y1="7" x2="210" y2="7" stroke="#1e293b" strokeWidth="1.5" />
                    <line x1="70" y1="7" x2="210" y2="7" stroke="#10b981" strokeWidth="1.5" className="sb-flow-dash" />
                    <line x1="210" y1="7" x2="350" y2="7" stroke="#1e293b" strokeWidth="1.5" />
                    <line x1="210" y1="7" x2="350" y2="7" stroke="#f59e0b" strokeWidth="1.5" className="sb-flow-dash-slow" />
                    <circle cx="70" cy="7" r="2.5" fill="#10b981" />
                    <circle cx="210" cy="7" r="2.5" fill="#f8fafc" />
                    <circle cx="350" cy="7" r="2.5" fill="#f59e0b" />
                  </svg>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-slate-800 rounded-lg border border-slate-800 overflow-hidden text-[11px] font-mono">
                    <div className="bg-[#0B0F14] px-3 py-2.5">
                      <div className="font-semibold text-white flex items-center gap-1.5">
                        <Cpu className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span>nano_node</span>
                      </div>
                      <div className="text-slate-400 text-[11px] mt-0.5 truncate">A0 · A1 · D2 · A2–A5 RNG</div>
                    </div>
                    <div className="bg-[#0B0F14] px-3 py-2.5">
                      <div className="font-semibold text-white flex items-center gap-1.5">
                        <Volume2 className="w-3 h-3 text-slate-300 shrink-0" />
                        <span>dev_master</span>
                      </div>
                      <div className="text-slate-400 text-[11px] mt-0.5 truncate">ST7789 · 5× Touch · GPIO 13</div>
                    </div>
                    <div className="bg-[#0B0F14] px-3 py-2.5">
                      <div className="font-semibold text-white flex items-center gap-1.5">
                        <HardDrive className="w-3 h-3 text-slate-300 shrink-0" />
                        <span>cam_gateway</span>
                      </div>
                      <div className="text-slate-400 text-[11px] mt-0.5 truncate">UART1 · 1-Bit SD · GPIO4 Off</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Full-Width Unboxed Key Specs Hairline Bar */}
          <div className="border-t border-slate-800/90 pt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-800/90">
            <div className="py-4 sm:py-0 sm:pr-6">
              <div className="text-[11px] font-mono text-slate-400">Sensing Matrix</div>
              <div className="text-base font-semibold text-white mt-1">CO · VOC Ind. · LPG · DHT22</div>
              <div className="text-xs text-slate-400 mt-0.5">32-sample averaging (nano_node)</div>
            </div>

            <div className="py-4 sm:py-0 sm:px-6">
              <div className="text-[11px] font-mono text-slate-400">Endurance Run (#{ENDURANCE_BENCHMARK.sessionId})</div>
              <div className="text-base font-semibold text-emerald-400 mt-1 tabular-nums">
                4 h 37 min · {ENDURANCE_BENCHMARK.sessionRecords.toLocaleString()} Rows
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {ENDURANCE_BENCHMARK.allValidityTrue.toLocaleString()} / {ENDURANCE_BENCHMARK.sessionRecords.toLocaleString()} valid &amp; online · 0 drops
              </div>
            </div>

            <div className="py-4 sm:py-0 sm:px-6">
              <div className="text-[11px] font-mono text-slate-400">Portable Build &amp; Power</div>
              <div className="text-base font-semibold text-white mt-1">ST7789 + 5× TTP223</div>
              <div className="text-xs text-slate-400 mt-0.5">PVC carbon-fibre · 4× 18650 IP5310</div>
            </div>

            <div className="py-4 sm:py-0 sm:pl-6">
              <div className="text-[11px] font-mono text-slate-400">Telemetry Archive</div>
              <div className="text-base font-semibold text-white mt-1 tabular-nums">
                {ENDURANCE_BENCHMARK.archiveTotalRecords.toLocaleString()} Rows · {ENDURANCE_BENCHMARK.archiveSessions} Runs
              </div>
              <div className="text-xs text-slate-400 mt-0.5">1-bit SD_MMC + Supabase PostgreSQL</div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: Architectural Index, Field Environment Context & 5-Stage Signal Chain */}
      <section className="bg-white py-16 sm:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Editorial Intro Header */}
          <div className="max-w-3xl space-y-4">
            <div className="text-xs font-sans font-semibold text-emerald-700">
              Precision Atmospheric Protection
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-950 leading-[1.08] text-balance">
              Engineered for environments where air quality safety cannot fail.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Carbon monoxide is colorless and odorless. Unvented LPG manifolds can reach explosive lower-limit ratios silently. SafeBreath separates dedicated sensing, deterministic local alarming, and asynchronous logging so critical hazard detection never waits for network availability.
            </p>
          </div>

          {/* Asymmetric Split: 01-04 Editorial Hardware List + Framed Architectural Photography */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-6 divide-y divide-slate-200 border-y border-slate-200">
              <div className="py-5 sm:py-6 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                  <span className="font-semibold text-emerald-700">01. Carbon Monoxide</span>
                  <span>ZE07-CO · GPIO 16/17</span>
                </div>
                <h3 className="text-lg font-bold text-slate-950">Electrochemical UART Cell</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Factory-calibrated digital UART module (0–500 ppm range, T90 &le; 60 s per Winsen datasheet) isolating carbon monoxide from cooking vapors and humidity.
                </p>
              </div>

              <div className="py-5 sm:py-6 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                  <span className="font-semibold text-emerald-700">02. VOC &amp; LPG Array</span>
                  <span>MQ-135 (A0) · MQ-6 (A1)</span>
                </div>
                <h3 className="text-lg font-bold text-slate-950">32-Sample Averaged SnO2 Channels</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  32-sample averaged analog reads across R<sub>L</sub> = 22 kΩ and dynamic R<sub>s</sub>/R<sub>0</sub> normalization track air-quality drift and propane/butane seepage (&ge; 48 h initial burn-in).
                </p>
              </div>

              <div className="py-5 sm:py-6 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                  <span className="font-semibold text-emerald-700">03. Climate &amp; Storage</span>
                  <span>DHT22 (D2) · 1-Bit SD_MMC</span>
                </div>
                <h3 className="text-lg font-bold text-slate-950">Compensation &amp; Gateway Logging</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Firmware f3.0rev4.0 samples DHT22 on <code className="font-mono text-xs">nano_node</code> D2 (leaving A2–A5 floating for RNG seeding), while <code className="font-mono text-xs">cam_gateway</code> mounts 1-bit SD_MMC (CLK 14, CMD 15, D0 2) with flash LED GPIO 4 forced OFF.
                </p>
              </div>

              <div className="py-5 sm:py-6 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                  <span className="font-semibold text-emerald-700">04. Local UI &amp; Power</span>
                  <span>ST7789 · 5× Touch · 1S4P IP5310</span>
                </div>
                <h3 className="text-lg font-bold text-slate-950">Portable PVC &amp; Metal-Mesh Assembly</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Housed in a PVC carbon-fibre enclosure with a metal-mesh intake guard and 4× 18650 (1S4P) + IP5310 power bus; <code className="font-mono text-xs">dev_master</code> drives the ST7789 IPS TFT (CS -1, BLK 3.3V), 5× TTP223 keys, and GPIO 13 siren offline.
                </p>
              </div>
            </div>

            {/* Right Interactive Hardware Enclosure & Bus Blueprint */}
            <div className="lg:col-span-6">
              <HardwareEnclosureBlueprint
                onOpenCad={() => {
                  setEngineeringTab('circuit');
                  const el = document.getElementById('technology');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
              />
            </div>
          </div>

          {/* Hairline-Connected 5-Stage Signal Chain */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 grid grid-cols-1 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden">
            <div className="p-4 sm:p-5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-semibold text-emerald-700">Sense</span>
                <span className="text-slate-400">T90 ≤ 60 s</span>
              </div>
              <div className="text-sm font-bold text-slate-950">Electrochemical &amp; SnO2</div>
              <p className="text-xs text-slate-600">ZE07-CO, MQ-135, MQ-6, DHT22</p>
            </div>
            <div className="p-4 sm:p-5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-semibold text-emerald-700">Sample</span>
                <span className="text-slate-400">115200 UART</span>
              </div>
              <div className="text-sm font-bold text-slate-950">32-Sample Nano ADC</div>
              <p className="text-xs text-slate-600">nano_node A0/A1/D2 → GPIO 3</p>
            </div>
            <div className="p-4 sm:p-5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-semibold text-emerald-700">Decide</span>
                <span className="text-slate-400">&lt; 10 ms MCU</span>
              </div>
              <div className="text-sm font-bold text-slate-950">Schmitt Hysteresis</div>
              <p className="text-xs text-slate-600">Zero false-trigger oscillation</p>
            </div>
            <div className="p-4 sm:p-5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-semibold text-emerald-700">Respond</span>
                <span className="text-slate-400">GPIO 13</span>
              </div>
              <div className="text-sm font-bold text-slate-950">85 dB @ 10 cm Siren</div>
              <p className="text-xs text-slate-600">1.3&quot; ST7789 + 5× Touch UI</p>
            </div>
            <div className="p-4 sm:p-5 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-semibold text-emerald-700">Archive</span>
                <span className="text-slate-400">5.55 s Med.</span>
              </div>
              <div className="text-sm font-bold text-slate-950">1-Bit SD + Supabase</div>
              <p className="text-xs text-slate-600">Local CSV + Android client</p>
            </div>
          </div>

          {/* Clean Hairline Target Deployment Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 border-y border-slate-200">
            <div className="py-6 md:pr-8 space-y-2">
              <div className="flex items-center gap-2 text-xs font-sans font-semibold text-emerald-700">
                <Flame className="w-3.5 h-3.5 shrink-0" />
                <span>LPG &amp; Burner Bays</span>
              </div>
              <h4 className="text-base font-bold text-slate-950">Commercial Kitchens &amp; Manifolds</h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Tracks slow LPG seepage and incomplete-combustion CO simultaneously while filtering ambient steam with electrochemical CO isolation.
              </p>
            </div>

            <div className="py-6 md:px-8 space-y-2">
              <div className="flex items-center gap-2 text-xs font-sans font-semibold text-slate-700">
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                <span>Mechanical &amp; Utility Rooms</span>
              </div>
              <h4 className="text-base font-bold text-slate-950">Off-Grid Exhaust &amp; Dead-Wi-Fi Zones</h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Decoupled local MCU alarm triggers independently of Wi-Fi status while 1-bit SD_MMC preserves complete session records on disk.
              </p>
            </div>

            <div className="py-6 md:pl-8 space-y-2">
              <div className="flex items-center gap-2 text-xs font-sans font-semibold text-slate-700">
                <FlaskConical className="w-3.5 h-3.5 shrink-0" />
                <span>Labs &amp; Fabrication Shops</span>
              </div>
              <h4 className="text-base font-bold text-slate-950">Solvent Fumes &amp; Soldering Stations</h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                32-sample averaged MQ-135 normalization monitors solvent and ammonia plume shifts while explicit sensor validity flags surface probe faults.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 3: Live Atmospheric Telemetry & Audit Ledger */}
      <section id="data" className="scroll-mt-16 bg-slate-50 py-16 sm:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="max-w-2xl space-y-2.5">
              <div className="text-xs font-sans font-semibold text-emerald-700">
                Live Atmospheric Telemetry
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-950 leading-[1.08] text-balance">
                Real-Time Stream &amp; Database Audit Ledger
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Live telemetry packets queried and streamed directly from Supabase <code className="font-mono text-xs text-emerald-700">public.sensor_logs</code>.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-slate-200 self-start md:self-auto">
              {[
                { id: 'live' as const, label: 'Live Stream & Charts' },
                { id: 'history' as const, label: 'Historical Audit Ledger' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDataTab(t.id)}
                  className={`relative px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] cursor-pointer ${
                    dataTab === t.id ? 'text-white' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {dataTab === t.id && (
                    <motion.span
                      layoutId="data-tab-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-md bg-slate-950"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={dataTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {dataTab === 'live' ? (
                <LiveTelemetryExperience telemetry={telemetry} />
              ) : (
                <DataHistorySection />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* BAND 4: Verified Public Health Evidence */}
      <section className="bg-white py-16 sm:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <WhyItMattersSection />
        </div>
      </section>

      {/* BAND 5: Autonomous Dual-Loop Safety & Threshold Hysteresis Explorer */}
      <section id="safety" className="scroll-mt-16 bg-slate-50 py-16 sm:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <LocalSafetySection />

          <div className="space-y-8 pt-10 border-t border-slate-200">
            <div className="max-w-2xl space-y-2.5">
              <div className="text-xs font-sans font-semibold text-emerald-700">
                Onboard Safety Intelligence
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 text-balance">
                Thresholds &amp; Hysteresis Evaluation
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Interactive threshold explorer demonstrating how SafeBreath transitions smoothly across Safe, Warning, and Danger states without false-trigger oscillation.
              </p>
            </div>

            <SafetyStateEngine />
          </div>
        </div>
      </section>

      {/* BAND 6: Hardware Architecture, Schematics, GPIO Pinout, Bench Validation & Engineering Document Center */}
      <section id="technology" className="scroll-mt-16 bg-white py-16 sm:py-20 border-b border-slate-200">
        <div id="system" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div className="max-w-2xl space-y-2.5">
                <div className="text-xs font-sans font-semibold text-emerald-700">
                  Hardware Architecture · Firmware f3.0rev4.0
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 text-balance">
                  Components, Schematics &amp; Endurance Metrics
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Explore the 3-node bus topology, 7-stage signal pipeline, interactive f3.0rev4.0 wiring diagram, GPIO pinout matrix, and 4 h 37 min endurance report below.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start lg:self-auto overflow-x-auto max-w-full">
                {[
                  { id: 'explorer' as const, label: 'Component Explorer' },
                  { id: 'pipeline' as const, label: '7-Stage Pipeline' },
                  { id: 'circuit' as const, label: 'Circuit CAD (f3.0rev4.0)' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setEngineeringTab(tab.id)}
                    className={`relative px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      engineeringTab === tab.id ? 'text-white' : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {engineeringTab === tab.id && (
                      <motion.span
                        layoutId="engineering-tab-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-slate-950"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={engineeringTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {engineeringTab === 'explorer' && <InteractiveHardwareExplorer />}
                {engineeringTab === 'pipeline' && <InteractiveSystemArchitecture />}
                {engineeringTab === 'circuit' && <CircuitDiagramViewer />}
              </motion.div>
            </AnimatePresence>
          </div>

          <TechnicalSpecsSection />

          <ValidationReadinessSection />

          {/* Quiet Engineering Documentation Row */}
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-sans font-semibold text-emerald-700">
                Engineering Documentation · Firmware f3.0rev4.0
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-950">
                Hardware Schematics, Pinout PDF &amp; Endurance Spec Package
              </h3>
              <p className="text-xs text-slate-600">
                Review the official Firmware f3.0rev4.0 wiring schematic PDF or export structured pinout, BOM, and measured endurance JSON specifications.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="/assets/aistudio/Firmware_pinout_diagram_-_Claude_8db8a4d2.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-950 transition-colors"
              >
                <span>Wiring Diagram (PDF)</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setEngineeringTab('circuit');
                  const el = document.getElementById('technology');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-950 cursor-pointer transition-colors"
              >
                <span>Open f3.0rev4.0 CAD</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadJsonSpec('safebreath-f3.0rev4.0-spec-package.json', {
                    revision: SYSTEM_SPECS.version,
                    enduranceBenchmark: ENDURANCE_BENCHMARK,
                    economics: ECONOMICS_SUMMARY,
                    pinout: HARDWARE_PINS,
                    bom: BILL_OF_MATERIALS,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                {exportedSpec ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <FileDown className="w-3.5 h-3.5" />
                )}
                <span>{exportedSpec ? 'Exported JSON' : 'Pinout & Endurance (JSON)'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 7: Connected Ecosystem & Live Supabase-Fed Android Showcase */}
      <section id="app" className="scroll-mt-16 bg-slate-50 py-16 sm:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <EcosystemSection telemetry={telemetry} />
        </div>
      </section>

      {/* BAND 8: Interactive Safety Logic Simulator */}
      <section id="simulator" className="scroll-mt-16 bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <div className="text-xs font-sans font-semibold text-emerald-700">
                Interactive Safety Logic Simulator · Client-Side Model
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 text-balance">
                Simulate the Hysteresis &amp; Fault Logic
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Inject synthetic gas spikes, simulate sensor disconnects, audition browser-synthesized 2.4 kHz audio alerts, and inspect simulated SD_MMC CSV and payload previews without touching physical hardware.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('data')}
              className="text-xs sm:text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>Inspect Live Hardware Stream</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <PrecisionHardwareSimulator />
        </div>
      </section>
    </div>
  );
};
