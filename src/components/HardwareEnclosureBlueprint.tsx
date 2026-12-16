import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Layers } from 'lucide-react';
import { ECONOMICS_SUMMARY } from '../data/hardwareData';

type BlueprintZoneId = 'intake' | 'nano' | 'master' | 'gateway';

interface BlueprintZone {
  id: BlueprintZoneId;
  code: string;
  title: string;
  subtitle: string;
  specLine: string;
  detail: string;
}

const BLUEPRINT_ZONES: BlueprintZone[] = [
  {
    id: 'intake',
    code: '01 · INTAKE PLENUM',
    title: 'Metal-Mesh Sensor Array',
    subtitle: 'ZE07-CO · MQ-135 · MQ-6 · DHT22',
    specLine: 'Metal-mesh intake guard · Open convection',
    detail:
      'Electrochemical CO module (ZE07-CO, 9600 UART2 to GPIO 16/17), 32-sample averaged SnO2 VOC/LPG channels (A0/A1 across RL = 22 kΩ), and DHT22 temperature/humidity probe (Nano D2) shielded behind a breathable metal mesh grille.',
  },
  {
    id: 'nano',
    code: '02 · NANO_NODE',
    title: 'Arduino Nano (5V ATmega328P)',
    subtitle: 'A0 · A1 · D2 · A2–A5 Floating RNG',
    specLine: 'UART0 115200 · 5V → 3.3V divider on D1 → GPIO 3',
    detail:
      'Acquires 32-sample averaged analog voltages on A0/A1 and DHT22 single-wire data on D2 while leaving A2–A5 floating for firmware RNG seeding. Streams crossed 115200 Serial packets across a resistive divider into dev_master GPIO 3.',
  },
  {
    id: 'master',
    code: '03 · DEV_MASTER',
    title: 'ESP32 DevKit Local Safety Core',
    subtitle: 'ST7789 SPI · 5× TTP223 · GPIO 13 · 1S4P IP5310',
    specLine: '3× Hardware UARTs · Offline < 10 ms MCU target',
    detail:
      'Runs Schmitt hysteresis and sensor validity checks completely offline. Drives the 1.3" ST7789 IPS TFT (GPIO 18/19/14/21, CS -1, BLK 3.3V), polls 5 active-HIGH TTP223 touch pads (GPIO 25–33), and triggers the GPIO 13 siren powered by 4× 18650 (1S4P) + IP5310.',
  },
  {
    id: 'gateway',
    code: '04 · CAM_GATEWAY',
    title: 'ESP32-CAM Storage & Sync Gateway',
    subtitle: '1-Bit SD_MMC (14/15/2) · GPIO 4 Flash OFF',
    specLine: 'UART1 115200 (U0R 3 / U0T 1) · Camera unused',
    detail:
      'Mounts microSD in 1-bit SD_MMC mode so GPIO 4 remains free and forced OFF (OV2640 sensor is never initialized). Buffers local CSV logs cleanly and streams structured packets over Wi-Fi to Supabase.',
  },
];

interface HardwareEnclosureBlueprintProps {
  onOpenCad?: () => void;
}

export const HardwareEnclosureBlueprint: React.FC<HardwareEnclosureBlueprintProps> = ({
  onOpenCad,
}) => {
  const [activeZone, setActiveZone] = useState<BlueprintZoneId>('master');
  const selected = BLUEPRINT_ZONES.find((z) => z.id === activeZone) ?? BLUEPRINT_ZONES[2];

  return (
    <div className="bg-[#0B0F14] text-white rounded-xl border border-slate-800 overflow-hidden">
      {/* Top Blueprint Header */}
      <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
          <Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="font-semibold text-white">Hardware Enclosure &amp; Bus Cutaway</span>
        </div>
        <span className="text-[11px] font-mono text-slate-400">Firmware f3.0rev4.0</span>
      </div>

      {/* Interactive Blueprint Canvas */}
      <div className="p-5 sm:p-6 space-y-5">
        {/* Layer Selector Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-800 rounded-lg border border-slate-800 overflow-hidden">
          {BLUEPRINT_ZONES.map((zone) => {
            const isActive = zone.id === activeZone;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setActiveZone(zone.id)}
                className={`relative px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'bg-[#0F151E] text-slate-400 hover:text-slate-200 hover:bg-[#131B26]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="enclosure-zone-bar"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute top-0 left-0 right-0 h-[2px] bg-emerald-400"
                    aria-hidden="true"
                  />
                )}
                <div
                  className={`text-[10px] font-mono truncate ${
                    isActive ? 'text-emerald-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {zone.code}
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">
                  {zone.title.split(' ')[0]} {zone.title.split(' ')[1]}
                </div>
              </button>
            );
          })}
        </div>

        {/* High-Detail Layered PCB & Enclosure Cross-Section SVG */}
        <div className="relative rounded-lg bg-[#090D12] border border-slate-800/90 p-3 sm:p-4 overflow-hidden">
          {/* Subtle hardware telemetry scan sweep */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-emerald-500/[0.06] via-emerald-500/[0.02] to-transparent sb-scanline"
          />
          <svg
            viewBox="0 0 640 340"
            className="relative w-full h-auto"
            role="img"
            aria-label="SafeBreath V3 PVC carbon-fibre enclosure and 3-board signal architecture cutaway"
          >
            <defs>
              <pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#151E2B" strokeWidth="0.7" />
              </pattern>
              <pattern id="mesh-hatch" width="7" height="7" patternUnits="userSpaceOnUse">
                <path d="M 0 7 L 7 0 M -2 2 L 2 -2 M 5 9 L 9 5" stroke="#334155" strokeWidth="0.9" />
              </pattern>
              <pattern id="pcb-carbon" width="8" height="8" patternUnits="userSpaceOnUse">
                <rect width="4" height="4" fill="#131922" />
                <rect x="4" y="4" width="4" height="4" fill="#131922" />
              </pattern>
            </defs>

            <rect width="640" height="340" fill="url(#bp-grid)" />

            {/* Outer PVC Carbon-Fibre Chassis Envelope */}
            <rect
              x="14"
              y="14"
              width="612"
              height="312"
              rx="12"
              fill="url(#pcb-carbon)"
              fillOpacity="0.45"
              stroke="#334155"
              strokeWidth="1.5"
            />
            <rect
              x="20"
              y="20"
              width="600"
              height="300"
              rx="8"
              fill="none"
              stroke="#1e293b"
              strokeWidth="1"
              strokeDasharray="6 4"
            />
            {/* Corner enclosure screws */}
            {[
              [26, 26],
              [614, 26],
              [26, 314],
              [614, 314],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r="3.5" fill="#1e293b" stroke="#475569" strokeWidth="0.8" />
                <line x1={cx - 2} y1={cy} x2={cx + 2} y2={cy} stroke="#475569" strokeWidth="0.8" />
              </g>
            ))}
            <text x="38" y="34" fill="#94A3B8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              PVC CARBON-FIBRE ENCLOSURE · COMMON GND PLANE
            </text>

            {/* Zone 1: Metal-Mesh Intake Plenum with Individual Module Silhouettes */}
            <g className="cursor-pointer" onClick={() => setActiveZone('intake')}>
              <rect
                x="34"
                y="46"
                width="572"
                height="80"
                rx="6"
                fill={activeZone === 'intake' ? '#0D1F18' : '#0E1520'}
                stroke={activeZone === 'intake' ? '#10B981' : '#263244'}
                strokeWidth={activeZone === 'intake' ? '1.8' : '1'}
              />
              <rect
                x="44"
                y="53"
                width="552"
                height="10"
                rx="2"
                fill="url(#mesh-hatch)"
                stroke="#334155"
                strokeWidth="0.7"
              />

              {/* MQ-135 Sintered Mesh Canister */}
              <g transform="translate(52, 70)">
                <rect width="114" height="46" rx="4" fill="#0B1119" stroke="#1e293b" />
                <circle cx="22" cy="23" r="13" fill="#1e293b" stroke="#10b981" strokeWidth="1.2" />
                <circle cx="22" cy="23" r="8" fill="url(#mesh-hatch)" stroke="#475569" strokeWidth="0.8" />
                <text x="42" y="20" fill="#F8FAFC" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  MQ-135
                </text>
                <text x="42" y="34" fill="#10B981" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                  A0 · RL 22kΩ
                </text>
              </g>

              {/* MQ-6 LPG Canister */}
              <g transform="translate(178, 70)">
                <rect width="114" height="46" rx="4" fill="#0B1119" stroke="#1e293b" />
                <circle cx="22" cy="23" r="13" fill="#1e293b" stroke="#10b981" strokeWidth="1.2" />
                <circle cx="22" cy="23" r="8" fill="url(#mesh-hatch)" stroke="#475569" strokeWidth="0.8" />
                <text x="42" y="20" fill="#F8FAFC" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  MQ-6
                </text>
                <text x="42" y="34" fill="#10B981" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                  A1 · RL 22kΩ
                </text>
              </g>

              {/* DHT22 Louvered Climate Probe */}
              <g transform="translate(304, 70)">
                <rect width="122" height="46" rx="4" fill="#0B1119" stroke="#1e293b" />
                <rect x="10" y="10" width="22" height="26" rx="2" fill="#cbd5e1" fillOpacity="0.16" stroke="#38bdf8" strokeWidth="1" />
                <line x1="14" y1="16" x2="28" y2="16" stroke="#38bdf8" strokeWidth="0.8" />
                <line x1="14" y1="21" x2="28" y2="21" stroke="#38bdf8" strokeWidth="0.8" />
                <line x1="14" y1="26" x2="28" y2="26" stroke="#38bdf8" strokeWidth="0.8" />
                <text x="40" y="20" fill="#F8FAFC" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  DHT22
                </text>
                <text x="40" y="34" fill="#38BDF8" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                  D2 · 1-Wire
                </text>
              </g>

              {/* ZE07-CO Electrochemical Cell */}
              <g transform="translate(438, 70)">
                <rect width="156" height="46" rx="4" fill="#0B1119" stroke="#f59e0b" strokeOpacity="0.4" />
                <rect x="10" y="10" width="24" height="26" rx="3" fill="#1e293b" stroke="#f59e0b" strokeWidth="1" />
                <circle cx="22" cy="23" r="6" fill="none" stroke="#f59e0b" strokeWidth="0.9" strokeDasharray="2 2" />
                <text x="42" y="20" fill="#F8FAFC" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                  ZE07-CO
                </text>
                <text x="42" y="34" fill="#F59E0B" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
                  UART2 · 9600
                </text>
              </g>
            </g>

            {/* Animated Signal Paths: Plenum -> Nano & ZE07 -> dev_master */}
            <line x1="108" y1="126" x2="108" y2="156" stroke="#1e293b" strokeWidth="2" />
            <line x1="108" y1="126" x2="108" y2="156" stroke="#10B981" strokeWidth="2" className="sb-flow-dash" />
            <line x1="175" y1="126" x2="175" y2="156" stroke="#1e293b" strokeWidth="1.6" />
            <line x1="175" y1="126" x2="175" y2="156" stroke="#38BDF8" strokeWidth="1.6" className="sb-flow-dash" />
            <path d="M 516 126 L 516 141 L 348 141 L 348 156" fill="none" stroke="#1e293b" strokeWidth="2" />
            <path d="M 516 126 L 516 141 L 348 141 L 348 156" fill="none" stroke="#F59E0B" strokeWidth="2" className="sb-flow-dash" />
            <text x="358" y="137" fill="#F59E0B" fontSize="8" fontFamily="IBM Plex Mono, monospace">
              GPIO 16/17 (9600)
            </text>

            {/* Zone 2: Arduino Nano (nano_node) */}
            <g className="cursor-pointer" onClick={() => setActiveZone('nano')}>
              <rect
                x="34"
                y="156"
                width="172"
                height="94"
                rx="6"
                fill={activeZone === 'nano' ? '#0D1F18' : '#111824'}
                stroke={activeZone === 'nano' ? '#10B981' : '#334155'}
                strokeWidth={activeZone === 'nano' ? '1.8' : '1'}
              />
              {/* ATmega328P QFP die visual */}
              <rect x="160" y="172" width="28" height="28" rx="2" fill="#0B0F14" stroke="#475569" strokeWidth="1" transform="rotate(45 174 186)" />
              <circle cx="174" cy="186" r="3" fill="#10B981" />
              <text x="46" y="175" fill="#10B981" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                nano_node (5V)
              </text>
              <text x="46" y="193" fill="#FFFFFF" fontSize="11.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
                Arduino Nano
              </text>
              <text x="46" y="213" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                32× ADC Avg (A0/A1)
              </text>
              <text x="46" y="229" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                A2–A5 Floating RNG
              </text>
              {/* USB port lip */}
              <rect x="44" y="242" width="22" height="8" rx="1" fill="#334155" />
            </g>

            {/* Crossed UART0 + 5V/3.3V Level Divider */}
            <line x1="206" y1="203" x2="254" y2="203" stroke="#1e293b" strokeWidth="2.5" />
            <line x1="206" y1="203" x2="254" y2="203" stroke="#F59E0B" strokeWidth="2.2" className="sb-flow-dash" />
            <rect x="213" y="187" width="34" height="15" rx="2" fill="#1E293B" stroke="#F59E0B" strokeWidth="1" />
            <text x="230" y="197.5" textAnchor="middle" fill="#FCD34D" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              5V/3V
            </text>

            {/* Zone 3: ESP32 DevKit (dev_master) */}
            <g className="cursor-pointer" onClick={() => setActiveZone('master')}>
              <rect
                x="254"
                y="156"
                width="178"
                height="94"
                rx="6"
                fill={activeZone === 'master' ? '#0D1F18' : '#111824'}
                stroke={activeZone === 'master' ? '#10B981' : '#334155'}
                strokeWidth={activeZone === 'master' ? '1.8' : '1'}
              />
              {/* Metallic WROOM shield + mini ST7789 outline */}
              <rect x="382" y="168" width="36" height="28" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
              <rect x="387" y="172" width="26" height="16" rx="1" fill="#090D12" stroke="#10b981" strokeWidth="0.7" />
              <text x="400" y="182" textAnchor="middle" fill="#10b981" fontSize="6" fontFamily="IBM Plex Mono, monospace">
                IPS
              </text>
              <text x="266" y="175" fill="#10B981" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                dev_master (3.3V)
              </text>
              <text x="266" y="193" fill="#FFFFFF" fontSize="11.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
                ESP32 DevKit V1
              </text>
              <text x="266" y="213" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                ST7789 (18/19/14/21)
              </text>
              <text x="266" y="229" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                5× TTP223 · Siren G13
              </text>
              {/* Buzzer acoustic arc indicator */}
              <circle cx="408" cy="233" r="4" fill="none" stroke="#f43f5e" strokeWidth="1" />
              <circle cx="408" cy="233" r="8" fill="none" stroke="#f43f5e" strokeWidth="0.7" strokeOpacity="0.5" strokeDasharray="2 2" />
            </g>

            {/* Crossed UART1 */}
            <line x1="432" y1="203" x2="464" y2="203" stroke="#1e293b" strokeWidth="2.5" />
            <line x1="432" y1="203" x2="464" y2="203" stroke="#F59E0B" strokeWidth="2.2" className="sb-flow-dash-slow" />
            <text x="448" y="194" textAnchor="middle" fill="#F59E0B" fontSize="7.5" fontFamily="IBM Plex Mono, monospace">
              UART1
            </text>

            {/* Zone 4: ESP32-CAM (cam_gateway) */}
            <g className="cursor-pointer" onClick={() => setActiveZone('gateway')}>
              <rect
                x="464"
                y="156"
                width="142"
                height="94"
                rx="6"
                fill={activeZone === 'gateway' ? '#0D1F18' : '#111824'}
                stroke={activeZone === 'gateway' ? '#10B981' : '#334155'}
                strokeWidth={activeZone === 'gateway' ? '1.8' : '1'}
              />
              {/* 1-bit microSD metal slot silhouette */}
              <rect x="572" y="168" width="24" height="22" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="0.9" />
              <text x="584" y="182" textAnchor="middle" fill="#cbd5e1" fontSize="6.5" fontFamily="IBM Plex Mono, monospace">
                SD
              </text>
              <text x="476" y="175" fill="#10B981" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                cam_gateway
              </text>
              <text x="476" y="193" fill="#FFFFFF" fontSize="11.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
                ESP32-CAM
              </text>
              <text x="476" y="213" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                1-Bit SD (14/15/2)
              </text>
              <text x="476" y="229" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                GPIO4 OFF · Wi-Fi
              </text>
            </g>

            {/* Bottom 1S4P Battery Bay (4x 18650 Cells + IP5310 PMIC) */}
            <rect
              x="34"
              y="266"
              width="572"
              height="40"
              rx="6"
              fill="#0E1520"
              stroke="#263244"
              strokeWidth="1"
            />
            {[0, 1, 2, 3].map((cell) => (
              <g key={cell} transform={`translate(${46 + cell * 48}, 275)`}>
                <rect width="38" height="20" rx="3" fill="#131F2C" stroke="#10B981" strokeWidth="1" />
                <rect x="38" y="6" width="3" height="8" rx="1" fill="#10B981" />
                <text x="19" y="13" textAnchor="middle" fill="#94A3B8" fontSize="7" fontFamily="IBM Plex Mono, monospace">
                  18650
                </text>
              </g>
            ))}
            <text x="252" y="284" fill="#CBD5E1" fontSize="9" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              1S4P PARALLEL PACK + IP5310 5V BUS
            </text>
            <text x="252" y="297" fill="#64748B" fontSize="8" fontFamily="IBM Plex Mono, monospace">
              Common GND Star Bus Across All 3 Controllers
            </text>
            <text x="594" y="290" textAnchor="end" fill="#10B981" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              PORTABLE BUILD
            </text>
          </svg>
        </div>

        {/* Hairline Technical Detail Footer with AnimatePresence */}
        <div className="pt-4 border-t border-slate-800 space-y-2.5">
          <AnimatePresence mode="wait">
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-emerald-400">{selected.code}</span>
                  <h4 className="text-sm font-bold text-white mt-0.5">{selected.title}</h4>
                </div>
                <span className="text-[11px] font-mono text-slate-400">{selected.specLine}</span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{selected.detail}</p>
            </motion.div>
          </AnimatePresence>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-mono text-slate-400 tabular-nums">
              Prototype BOM: &#8377;{ECONOMICS_SUMMARY.completePrototypeInr.toLocaleString('en-IN')} · Batch Target &#8377;{ECONOMICS_SUMMARY.batchProductionTargetInr.toLocaleString('en-IN')}
            </span>

            {onOpenCad && (
              <button
                type="button"
                onClick={onOpenCad}
                className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>Open Full Schematic CAD</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
