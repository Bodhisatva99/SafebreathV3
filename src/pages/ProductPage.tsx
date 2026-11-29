import React, { useState } from 'react';
import { motion } from 'motion/react';
import { NavSection } from '../types';
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Play,
  Cpu,
  Volume2,
  HardDrive,
  RefreshCw,
  FileDown,
  Check,
} from 'lucide-react';
import { triggerTextDownload } from '../lib/downloadHelper';
import { useLiveTelemetry } from '../lib/useLiveTelemetry';
import {
  SHARED_THRESHOLDS,
  evaluateTelemetrySafety,
  getSafetyBadgeClasses,
} from '../lib/safetyConfig';
import {
  SYSTEM_SPECS,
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

interface ProductPageProps {
  onNavigate: (section: NavSection) => void;
}

export const ProductPage: React.FC<ProductPageProps> = ({ onNavigate }) => {
  const telemetry = useLiveTelemetry();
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

  const statusDotColor = !liveReading
    ? 'bg-slate-400'
    : safety.status === 'DANGER' || safety.status === 'SENSOR FAULT'
    ? 'bg-rose-600'
    : safety.status === 'WARNING' || safety.status === 'STALE' || safety.status === 'UNKNOWN'
    ? 'bg-amber-500'
    : 'bg-emerald-600';

  const renderHeroValue = (val: number | undefined, isValid?: boolean) => {
    if (isLoading && !liveReading) {
      return <span className="inline-block h-7 w-14 rounded-md bg-slate-200 animate-pulse align-middle" />;
    }
    if (liveReading && isValid === false) {
      return <span className="text-rose-700 text-base sm:text-lg font-bold">FAULT</span>;
    }
    if (val === undefined || val === null || !Number.isFinite(val)) {
      return '—';
    }
    return (
      <span className={liveReading && isValid !== true ? 'text-amber-700' : 'text-slate-950'}>
        {val}
      </span>
    );
  };

  const renderThresholdBar = (
    val: number | undefined,
    maxScale: number,
    warn: number,
    danger: number,
    isValid?: boolean
  ) => {
    const num = typeof val === 'number' && Number.isFinite(val) && isValid !== false ? val : 0;
    const pct = Math.min(100, Math.max(0, (num / maxScale) * 100));
    const tone =
      isValid === false || num > danger
        ? 'bg-rose-600'
        : num > warn
        ? 'bg-amber-500'
        : 'bg-emerald-600';

    return (
      <div className="mt-2.5 h-1 rounded-full bg-slate-200 overflow-hidden">
        <div className={`h-full transition-all duration-300 ${tone}`} style={{ width: `${pct}%` }} />
      </div>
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
      {/* BAND 1: Flagship Product Hero (Engineered Hardware Elevation + Real-Time Supabase Telemetry) */}
      <section className="relative bg-slate-50 pt-12 sm:pt-16 pb-14 sm:pb-20 overflow-hidden border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Headline & Primary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-emerald-700">
                <SafeBreathShieldSymbol size={18} />
                <span>SafeBreath V3 · Firmware F3.0</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-[-0.035em] leading-[1.06] text-slate-950 text-balance">
                Detect hidden gas hazards. Alert locally. Preserve the evidence.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Autonomous multi-gas safety and atmospheric telemetry uniting electrochemical Carbon Monoxide (ZE07-CO), broad-response VOC trend sensing (MQ-135), combustible LPG detection (MQ-6), and precision ambient climate tracking (DHT22) with a 1.3&quot; ST7789 IPS color UI, 5x TTP223 capacitive touch controls, and an offline &lt; 10 ms MCU decision target.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('data')}
                  className="px-5 py-3 rounded-lg bg-slate-950 hover:bg-slate-800 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap min-h-[46px] cursor-pointer shadow-xs"
                >
                  <span>Explore Live Telemetry</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('simulator')}
                  className="px-5 py-3 rounded-lg bg-white hover:bg-slate-100 text-slate-950 font-semibold text-sm border border-slate-200 transition-colors flex items-center justify-center gap-2 whitespace-nowrap min-h-[46px] cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current text-emerald-700 shrink-0" />
                  <span>Logic Simulator</span>
                </button>

                <DownloadAppButton variant="hero" />
              </div>
            </motion.div>

            {/* Right Real-Time Hardware Unit & Live Node Telemetry Card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: 'easeOut' }}
              className="lg:col-span-6"
            >
              <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.12)] space-y-5">
                {/* Instrument Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <SafeBreathShieldSymbol size={22} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-950">
                          SafeBreath Live Node {liveReading?.device_id ? `(${liveReading.device_id})` : ''}
                        </span>
                        {!isLoading && liveReading && (
                          <span className={`inline-flex h-2 w-2 rounded-full ${statusDotColor}`} title={safety.headline} />
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 tabular-nums">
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
                      className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-900 border border-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
                      aria-label="Refresh live hero readings"
                      title="Refresh live readings"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoading || isRefreshing ? 'animate-spin' : ''}`} />
                    </button>

                    <span
                      className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border ${
                        isLoading && !liveReading
                          ? 'bg-slate-50 text-slate-500 border-slate-200'
                          : !liveReading
                          ? 'bg-slate-50 text-slate-500 border-slate-200'
                          : getSafetyBadgeClasses(safety.status)
                      }`}
                    >
                      {isLoading && !liveReading
                        ? 'Syncing…'
                        : !liveReading
                        ? 'No Signal'
                        : safety.status === 'NORMAL'
                        ? isRealtimeConnected
                          ? 'Live: Normal'
                          : 'Verified Normal'
                        : safety.badgeText}
                    </span>
                  </div>
                </div>

                {/* Non-normal diagnostic notice if stale, fault, unknown, warning, or danger */}
                {!isLoading && liveReading && safety.status !== 'NORMAL' && (
                  <div
                    className={`rounded-lg px-3.5 py-2 text-[11px] font-mono border ${
                      safety.status === 'DANGER' || safety.status === 'SENSOR FAULT'
                        ? 'bg-rose-50 border-rose-200 text-rose-800'
                        : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                  >
                    <span className="font-bold">{safety.headline}:</span> {safety.reason}
                  </div>
                )}

                {/* Live 3 Primary Gas Readouts with Threshold Headroom Bars */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-500">
                      <span>CO</span>
                      <span>ZE07</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums mt-1.5">
                      {renderHeroValue(liveReading?.co_ppm, liveReading?.co_valid)}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">ppm · warn 35</div>
                    {renderThresholdBar(
                      liveReading?.co_ppm,
                      120,
                      SHARED_THRESHOLDS.co.warnEnter,
                      SHARED_THRESHOLDS.co.dangerEnter,
                      liveReading?.co_valid
                    )}
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-500">
                      <span>VOC Ind.</span>
                      <span>MQ-135</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums mt-1.5">
                      {renderHeroValue(liveReading?.voc_ppm, liveReading?.voc_valid)}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">idx · warn 200</div>
                    {renderThresholdBar(
                      liveReading?.voc_ppm,
                      SHARED_THRESHOLDS.voc.maxScale,
                      SHARED_THRESHOLDS.voc.warnEnter,
                      SHARED_THRESHOLDS.voc.dangerEnter,
                      liveReading?.voc_valid
                    )}
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-500">
                      <span>LPG</span>
                      <span>MQ-6</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-bold font-mono tabular-nums mt-1.5">
                      {renderHeroValue(liveReading?.lpg_ppm, liveReading?.lpg_valid)}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">ppm · warn 500</div>
                    {renderThresholdBar(
                      liveReading?.lpg_ppm,
                      SHARED_THRESHOLDS.lpg.maxScale,
                      SHARED_THRESHOLDS.lpg.warnEnter,
                      SHARED_THRESHOLDS.lpg.dangerEnter,
                      liveReading?.lpg_valid
                    )}
                  </div>
                </div>

                {/* Climate Summary & Hardware Topology Link */}
                <div className="pt-3.5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] font-mono">
                  <div className="flex items-center gap-4 text-slate-600 tabular-nums">
                    <span>
                      DHT22 Ambient:{' '}
                      <strong
                        className={
                          liveReading?.dht_valid === false
                            ? 'text-rose-700'
                            : liveReading && liveReading.dht_valid !== true
                            ? 'text-amber-700'
                            : 'text-slate-950'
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
                    <span className="text-slate-300">·</span>
                    <span>
                      RH:{' '}
                      <strong
                        className={
                          liveReading?.dht_valid === false
                            ? 'text-rose-700'
                            : liveReading && liveReading.dht_valid !== true
                            ? 'text-amber-700'
                            : 'text-slate-950'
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
                    className="text-emerald-700 hover:text-emerald-800 font-semibold inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
                  >
                    <span>F3.0 Pinout &amp; CAD</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 3-Node Architecture Compact Strip */}
                <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
                    <div className="font-bold text-slate-950 flex items-center gap-1">
                      <Cpu className="w-3 h-3 text-emerald-700 shrink-0" />
                      <span>Nano Node</span>
                    </div>
                    <div className="text-slate-500 text-[10px] mt-0.5 truncate">A0 · A1 · D2 (DHT22)</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
                    <div className="font-bold text-slate-950 flex items-center gap-1">
                      <Volume2 className="w-3 h-3 text-slate-700 shrink-0" />
                      <span>ESP32 Main</span>
                    </div>
                    <div className="text-slate-500 text-[10px] mt-0.5 truncate">ST7789 · Touch x5 · 13</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2">
                    <div className="font-bold text-slate-950 flex items-center gap-1">
                      <HardDrive className="w-3 h-3 text-slate-700 shrink-0" />
                      <span>CAM Gateway</span>
                    </div>
                    <div className="text-slate-500 text-[10px] mt-0.5 truncate">UART1 · 1-Bit SD_MMC</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Full-Width Key Specs Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-2xl border border-slate-200 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            <div className="p-5 sm:p-6">
              <div className="text-xs font-mono text-slate-500">Multi-Channel Array</div>
              <div className="text-lg sm:text-xl font-bold text-slate-950 mt-1">CO · VOC Ind. · LPG · DHT22</div>
              <div className="text-xs text-slate-500 mt-0.5">16-sample ADC averaging (Nano)</div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="text-xs font-mono text-slate-500">MCU Decision Loop Target</div>
              <div className="text-lg sm:text-xl font-bold text-emerald-700 mt-1 tabular-nums">&lt; 10 ms Design Target</div>
              <div className="text-xs text-slate-500 mt-0.5">85 dB @ 10 cm (datasheet) via GPIO 13</div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="text-xs font-mono text-slate-500">Controller &amp; Local UI</div>
              <div className="text-lg sm:text-xl font-bold text-slate-950 mt-1">3-Node + Color IPS</div>
              <div className="text-xs text-slate-500 mt-0.5">1.3&quot; ST7789 SPI + 5x TTP223</div>
            </div>

            <div className="p-5 sm:p-6">
              <div className="text-xs font-mono text-slate-500">Telemetry Storage</div>
              <div className="text-lg sm:text-xl font-bold text-slate-950 mt-1">SD_MMC + Cloud</div>
              <div className="text-xs text-slate-500 mt-0.5">Local CSV black-box &amp; Supabase</div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: Precision Sensing Bento, Legacy vs SafeBreath, 5-Stage Pipeline & Deployment Environments */}
      <section className="bg-white py-20 sm:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-700">
                Precision Atmospheric Protection
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-950 leading-[1.08] text-balance">
                Engineered for spaces where air safety is non-negotiable.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Carbon monoxide is colorless and odorless. LPG leaks can reach explosive ratios before occupants notice a scent. SafeBreath replaces single-gas beepers with concurrent sensing, explicit fault detection, and auditable event preservation.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-xl bg-slate-50 p-6 space-y-2.5 border border-slate-200">
                <div className="flex items-center gap-2 text-rose-700 font-bold text-xs font-mono uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Legacy Detectors</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Track one gas only, hide silent sensor disconnects, and leave zero historical telemetry logs when an incident occurs.
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-6 space-y-2.5 border border-slate-200">
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs font-mono uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>SafeBreath V3</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Electrochemical CO, SnO2 VOC/LPG, ambient temperature latch, fault isolation, SD_MMC black-box CSV logs, and live Supabase sync.
                </p>
              </div>
            </div>
          </div>

          {/* 4-Pillar Hardware Bento (Restrained Monochrome Precision) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-slate-50 rounded-2xl p-7 sm:p-8 space-y-2.5 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 font-semibold">
                <span className="text-emerald-700">01 · Carbon Monoxide</span>
                <span>ZE07-CO · GPIO 16/17</span>
              </div>
              <h3 className="text-xl font-bold text-slate-950">Electrochemical UART Cell</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Factory-calibrated digital UART module (0–500 ppm range, T90 &le; 60 s per Winsen datasheet) minimizing cooking-vapor and humidity false alarms.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-7 sm:p-8 space-y-2.5 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 font-semibold">
                <span className="text-emerald-700">02 · Air-Quality Indicator &amp; LPG</span>
                <span>MQ-135 (A0) · MQ-6 (A1)</span>
              </div>
              <h3 className="text-xl font-bold text-slate-950">16-Sample Averaged SnO2 Array</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                16-sample averaged analog reads across RL = 1.0 kΩ and dynamic Rs/R0 normalization track broad VOC air-quality trends and propane/butane leaks (&ge; 48 h initial burn-in).
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-7 sm:p-8 space-y-2.5 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 font-semibold">
                <span className="text-emerald-700">03 · Climate &amp; Gateway Storage</span>
                <span>DHT22 (D2) · 1-Bit SD_MMC</span>
              </div>
              <h3 className="text-xl font-bold text-slate-950">DHT22 Climate &amp; 1-Bit SD Bus</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                F3.0 upgrades DHT11 to DHT22 (-40 to +80 &deg;C &plusmn;0.5 &deg;C, 0–100% RH &plusmn;2 %) on Nano D2, while ESP32-CAM runs 1-bit SD_MMC (CLK 14, CMD 15, DATA0 2) without esp_camera overhead.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-7 sm:p-8 space-y-2.5 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 font-semibold">
                <span className="text-emerald-700">04 · Local IPS UI, Touch &amp; Siren</span>
                <span>18/19/14/21 · 25/26/27/32/33 · 13</span>
              </div>
              <h3 className="text-xl font-bold text-slate-950">&lt; 10 ms MCU Decision Target</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Autonomous ESP32 hysteresis drives the GPIO 13 buzzer, renders a 1.3&quot; 240&times;240 ST7789 SPI TFT (CS -1, BLK 3.3V), and scans 5x active-HIGH TTP223 touch inputs (25, 26, 27, 32, 33) offline.
              </p>
            </div>
          </div>

          {/* Unboxed 5-Stage Signal Chain */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 pt-8 border-t border-slate-200">
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-emerald-700">01 · Sense</div>
              <div className="text-sm font-bold text-slate-950">Electrochemical &amp; SnO2</div>
              <p className="text-xs text-slate-600">ZE07-CO, MQ-135, MQ-6, DHT22</p>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-emerald-700">02 · Sample</div>
              <div className="text-sm font-bold text-slate-950">16-Sample Nano ADC</div>
              <p className="text-xs text-slate-600">UART0 115200 (GPIO 3/1)</p>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-emerald-700">03 · Decide</div>
              <div className="text-sm font-bold text-slate-950">Schmitt Hysteresis</div>
              <p className="text-xs text-slate-600">Zero false-trigger oscillation</p>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-emerald-700">04 · Respond</div>
              <div className="text-sm font-bold text-slate-950">85 dB @ 10 cm Siren</div>
              <p className="text-xs text-slate-600">1.3&quot; ST7789 + GPIO 13 + 5x Touch</p>
            </div>
            <div className="col-span-2 sm:col-span-1 space-y-1">
              <div className="text-xs font-mono font-semibold text-emerald-700">05 · Archive</div>
              <div className="text-sm font-bold text-slate-950">1-Bit SD + Supabase</div>
              <p className="text-xs text-slate-600">Local CSV + Android client</p>
            </div>
          </div>

          {/* Target Deployment & Economics */}
          <div className="pt-8 border-t border-slate-200 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="text-xs font-mono font-semibold text-emerald-700 uppercase tracking-wider">
                  Target Deployment &amp; Economics
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-950 mt-1">
                  Built for High-Risk Micro-Environments at Accessible Cost
                </h3>
              </div>
              <div className="text-xs font-mono text-slate-600">
                Prototype &#8377;{ECONOMICS_SUMMARY.completePrototypeInr.toLocaleString('en-IN')} · Batch Est. &#8377;{ECONOMICS_SUMMARY.batchProductionTargetInr.toLocaleString('en-IN')} · Nov 2026 INR Basis
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-xl bg-slate-50 p-6 border border-slate-200 space-y-2">
                <div className="text-xs font-mono font-bold text-emerald-700">01 · Domestic LPG Kitchens</div>
                <h4 className="text-base font-bold text-slate-950">Unvented Cylinders &amp; Cooking Stoves</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Detects slow LPG manifold seepage and incomplete-combustion CO simultaneously while ignoring benign steam via electrochemical CO isolation.
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-6 border border-slate-200 space-y-2">
                <div className="text-xs font-mono font-bold text-slate-700">02 · Enclosed Utility &amp; Generator Bays</div>
                <h4 className="text-base font-bold text-slate-950">Off-Grid Exhaust &amp; Dead-Wi-Fi Zones</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Decoupled local MCU alarm triggers within the &lt; 10 ms design target even without Wi-Fi, while 1-bit SD_MMC logs evidence for post-incident audit.
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-6 border border-slate-200 space-y-2">
                <div className="text-xs font-mono font-bold text-slate-700">03 · Academic &amp; Fabrication Labs</div>
                <h4 className="text-base font-bold text-slate-950">Solvent Fumes &amp; Soldering Benches</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  16-sample averaged MQ-135 baseline normalization tracks broad solvent/ammonia fume rises while explicit fault flags prevent silent probe disconnects.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 3: Live Atmospheric Telemetry & Audit Ledger */}
      <section id="data" className="scroll-mt-16 bg-white py-20 sm:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="max-w-2xl space-y-2.5">
              <div className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-700">
                Live Atmospheric Telemetry
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-950 leading-[1.08]">
                Real-Time Stream &amp; Database Audit Ledger
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Live telemetry packets queried and streamed directly from Supabase <code className="font-mono text-xs text-emerald-700">public.sensor_logs</code>.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setDataTab('live')}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] cursor-pointer ${
                  dataTab === 'live' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Live Stream &amp; Charts
              </button>
              <button
                type="button"
                onClick={() => setDataTab('history')}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] cursor-pointer ${
                  dataTab === 'history' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Historical Audit Ledger
              </button>
            </div>
          </div>

          {dataTab === 'live' ? (
            <LiveTelemetryExperience telemetry={telemetry} />
          ) : (
            <DataHistorySection />
          )}
        </div>
      </section>

      {/* BAND 4: Verified Public Health Evidence */}
      <section className="bg-slate-50 py-20 sm:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <WhyItMattersSection />
        </div>
      </section>

      {/* BAND 5: Autonomous Dual-Loop Safety & Threshold Hysteresis Explorer */}
      <section id="safety" className="scroll-mt-16 bg-white py-20 sm:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <LocalSafetySection />

          <div className="space-y-8 pt-10 border-t border-slate-200">
            <div className="max-w-2xl space-y-2.5">
              <div className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-700">
                Onboard Safety Intelligence
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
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
      <section id="technology" className="scroll-mt-16 bg-slate-50 py-20 sm:py-24 border-b border-slate-200">
        <div id="system" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div className="max-w-2xl space-y-2.5">
                <div className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-700">
                  Hardware Architecture · Firmware F3.0
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
                  Components, Schematics &amp; Metrology
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Explore the physical bus topology, 7-stage signal pipeline, interactive CAD schematic, source-verified F3.0 GPIO pinout matrix, and bench validation checklist below.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-slate-200 self-start lg:self-auto overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setEngineeringTab('explorer')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    engineeringTab === 'explorer' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Component Explorer
                </button>
                <button
                  type="button"
                  onClick={() => setEngineeringTab('pipeline')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    engineeringTab === 'pipeline' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  7-Stage Pipeline
                </button>
                <button
                  type="button"
                  onClick={() => setEngineeringTab('circuit')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    engineeringTab === 'circuit' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Circuit CAD (F3.0)
                </button>
              </div>
            </div>

            {engineeringTab === 'explorer' && <InteractiveHardwareExplorer />}
            {engineeringTab === 'pipeline' && <InteractiveSystemArchitecture />}
            {engineeringTab === 'circuit' && <CircuitDiagramViewer />}
          </div>

          {/* Always-Accessible F3.0 GPIO Pinout Reference, Calibration Math & BOM */}
          <TechnicalSpecsSection />

          {/* Bench Validation Matrix & Prototype Readiness */}
          <ValidationReadinessSection />

          {/* Engineering Document Center */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-mono font-semibold text-emerald-700">
                Engineering Document Center · Firmware F3.0
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-950">
                Exportable Hardware Schematics, Pinout &amp; BOM Packages
              </h3>
              <p className="text-xs text-slate-600">
                Download structured F3.0 JSON specification artifacts for hardware builders, compliance audits, or inspect the interactive CAD schematic above.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setEngineeringTab('circuit');
                  const el = document.getElementById('technology');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-slate-950 cursor-pointer"
              >
                <span>Open F3.0 CAD</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadJsonSpec('safebreath-f3.0-bom-pinout.json', {
                    revision: SYSTEM_SPECS.version,
                    economics: ECONOMICS_SUMMARY,
                    pinout: HARDWARE_PINS,
                    bom: BILL_OF_MATERIALS,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                {exportedSpec ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <FileDown className="w-3.5 h-3.5" />
                )}
                <span>{exportedSpec ? 'Exported JSON' : 'Pinout & BOM (JSON)'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 7: Connected Ecosystem & Live Supabase-Fed Android Showcase */}
      <section id="app" className="scroll-mt-16 bg-white py-20 sm:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <EcosystemSection telemetry={telemetry} />
        </div>
      </section>

      {/* BAND 8: Interactive Safety Logic Simulator */}
      <section id="simulator" className="scroll-mt-16 bg-white py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <div className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-700">
                Interactive Safety Logic Simulator · Client-Side Model
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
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
