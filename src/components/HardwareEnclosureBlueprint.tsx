import React, { useState } from 'react';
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
      'Electrochemical CO module (ZE07-CO, 9600 UART2 to GPIO 16/17), 16-sample averaged SnO2 VOC/LPG channels (A0/A1 across RL = 1.0 kΩ), and DHT22 temperature/humidity probe (Nano D2) shielded behind a breathable metal mesh grille.',
  },
  {
    id: 'nano',
    code: '02 · NANO_NODE',
    title: 'Arduino Nano (5V ATmega328P)',
    subtitle: 'A0 · A1 · D2 · A2–A5 Floating RNG',
    specLine: 'UART0 115200 · 5V → 3.3V divider on D1 → GPIO 3',
    detail:
      'Acquires 16-sample averaged analog voltages on A0/A1 and DHT22 single-wire data on D2 while leaving A2–A5 floating for firmware RNG seeding. Streams crossed 115200 Serial packets across a resistive divider into dev_master GPIO 3.',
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
                className={`px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'bg-[#0F151E] text-slate-400 hover:text-slate-200 hover:bg-[#131B26]'
                }`}
              >
                <div
                  className={`text-[10px] font-mono truncate ${
                    isActive ? 'text-emerald-400 font-semibold' : 'text-slate-500'
                  }`}
                >
                  {zone.code}
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">{zone.title.split(' ')[0]} {zone.title.split(' ')[1]}</div>
              </button>
            );
          })}
        </div>

        {/* Crisp Technical Cross-Section SVG */}
        <div className="rounded-lg bg-[#090D12] border border-slate-800/90 p-3 sm:p-4">
          <svg
            viewBox="0 0 640 310"
            className="w-full h-auto"
            role="img"
            aria-label="SafeBreath V3 PVC carbon-fibre enclosure and 3-board signal architecture cutaway"
          >
            <defs>
              <pattern id="bp-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#151E2B" strokeWidth="0.7" />
              </pattern>
              <pattern id="mesh-hatch" width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M 0 8 L 8 0 M -2 2 L 2 -2 M 6 10 L 10 6" stroke="#334155" strokeWidth="0.9" />
              </pattern>
            </defs>

            <rect width="640" height="310" fill="url(#bp-grid)" />

            {/* Outer PVC Carbon-Fibre Chassis Envelope */}
            <rect
              x="18"
              y="18"
              width="604"
              height="274"
              rx="10"
              fill="none"
              stroke="#334155"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <text x="30" y="34" fill="#64748B" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              PVC CARBON-FIBRE ENCLOSURE · COMMON GND BUS
            </text>

            {/* Zone 1: Metal-Mesh Intake Plenum */}
            <g
              className="cursor-pointer"
              onClick={() => setActiveZone('intake')}
            >
              <rect
                x="34"
                y="48"
                width="572"
                height="62"
                rx="6"
                fill={activeZone === 'intake' ? '#0D1F18' : '#0E1520'}
                stroke={activeZone === 'intake' ? '#10B981' : '#263244'}
                strokeWidth={activeZone === 'intake' ? '1.8' : '1'}
              />
              <rect
                x="44"
                y="55"
                width="552"
                height="11"
                rx="2"
                fill="url(#mesh-hatch)"
                stroke="#334155"
                strokeWidth="0.7"
              />
              <text x="52" y="83" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                METAL-MESH INTAKE GUARD
              </text>
              <text x="52" y="99" fill="#F8FAFC" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                MQ-135 (A0)  ·  MQ-6 (A1)  ·  DHT22 (D2)  ·  ZE07-CO (UART2 9600)
              </text>
            </g>

            {/* Signal Paths: Sensors -> Nano & ZE07 -> Master */}
            <line x1="120" y1="110" x2="120" y2="140" stroke="#10B981" strokeWidth="1.8" />
            <line x1="210" y1="110" x2="210" y2="140" stroke="#38BDF8" strokeWidth="1.4" strokeDasharray="3 2" />
            <line x1="395" y1="110" x2="395" y2="140" stroke="#F59E0B" strokeWidth="1.8" />
            <text x="403" y="130" fill="#F59E0B" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
              GPIO 16/17
            </text>

            {/* Zone 2: Arduino Nano (nano_node) */}
            <g className="cursor-pointer" onClick={() => setActiveZone('nano')}>
              <rect
                x="34"
                y="140"
                width="172"
                height="88"
                rx="6"
                fill={activeZone === 'nano' ? '#0D1F18' : '#111824'}
                stroke={activeZone === 'nano' ? '#10B981' : '#334155'}
                strokeWidth={activeZone === 'nano' ? '1.8' : '1'}
              />
              <text x="46" y="160" fill="#10B981" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                nano_node (5V)
              </text>
              <text x="46" y="177" fill="#FFFFFF" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
                Arduino Nano
              </text>
              <text x="46" y="195" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                16× ADC Avg (A0/A1)
              </text>
              <text x="46" y="211" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                A2–A5 Floating RNG
              </text>
            </g>

            {/* Crossed UART0 + 5V Divider */}
            <line x1="206" y1="184" x2="254" y2="184" stroke="#F59E0B" strokeWidth="2" />
            <rect x="213" y="170" width="34" height="14" rx="2" fill="#1E293B" stroke="#F59E0B" strokeWidth="0.9" />
            <text x="230" y="180" textAnchor="middle" fill="#FCD34D" fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              5V/3V
            </text>

            {/* Zone 3: ESP32 DevKit (dev_master) */}
            <g className="cursor-pointer" onClick={() => setActiveZone('master')}>
              <rect
                x="254"
                y="140"
                width="178"
                height="88"
                rx="6"
                fill={activeZone === 'master' ? '#0D1F18' : '#111824'}
                stroke={activeZone === 'master' ? '#10B981' : '#334155'}
                strokeWidth={activeZone === 'master' ? '1.8' : '1'}
              />
              <text x="266" y="160" fill="#10B981" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                dev_master (3.3V)
              </text>
              <text x="266" y="177" fill="#FFFFFF" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
                ESP32 DevKit V1
              </text>
              <text x="266" y="195" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                ST7789 (18/19/14/21)
              </text>
              <text x="266" y="211" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                5× TTP223 · Siren G13
              </text>
            </g>

            {/* Crossed UART1 */}
            <line x1="432" y1="184" x2="464" y2="184" stroke="#F59E0B" strokeWidth="2" />
            <text x="448" y="176" textAnchor="middle" fill="#F59E0B" fontSize="7.5" fontFamily="IBM Plex Mono, monospace">
              UART1
            </text>

            {/* Zone 4: ESP32-CAM (cam_gateway) */}
            <g className="cursor-pointer" onClick={() => setActiveZone('gateway')}>
              <rect
                x="464"
                y="140"
                width="142"
                height="88"
                rx="6"
                fill={activeZone === 'gateway' ? '#0D1F18' : '#111824'}
                stroke={activeZone === 'gateway' ? '#10B981' : '#334155'}
                strokeWidth={activeZone === 'gateway' ? '1.8' : '1'}
              />
              <text x="476" y="160" fill="#10B981" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                cam_gateway
              </text>
              <text x="476" y="177" fill="#FFFFFF" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
                ESP32-CAM
              </text>
              <text x="476" y="195" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                1-Bit SD (14/15/2)
              </text>
              <text x="476" y="211" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                GPIO4 OFF · Wi-Fi
              </text>
            </g>

            {/* Bottom Battery & Power Distribution Bar */}
            <rect
              x="34"
              y="246"
              width="572"
              height="32"
              rx="5"
              fill="#0E1520"
              stroke="#263244"
              strokeWidth="1"
            />
            <text x="48" y="266" fill="#CBD5E1" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              1S4P POWER SUBSYSTEM: 4× 18650 CELLS + IP5310 5V REGULATED BUS
            </text>
            <text x="594" y="266" textAnchor="end" fill="#10B981" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              PORTABLE BUILD
            </text>
          </svg>
        </div>

        {/* Hairline Technical Detail Footer */}
        <div className="pt-4 border-t border-slate-800 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono text-emerald-400">{selected.code}</span>
              <h4 className="text-sm font-bold text-white mt-0.5">{selected.title}</h4>
            </div>
            <span className="text-[11px] font-mono text-slate-400">{selected.specLine}</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">{selected.detail}</p>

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
