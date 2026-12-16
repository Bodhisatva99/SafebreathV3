import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wind,
  Activity,
  Cpu,
  Database,
  Smartphone,
  ShieldCheck,
  HardDrive,
} from 'lucide-react';

export const InteractiveSystemArchitecture: React.FC = () => {
  const [activeLayer, setActiveLayer] = useState<number>(0);

  const layers = [
    {
      id: 'env',
      number: '01',
      name: 'Physical Environment',
      subtitle: 'Atmospheric & Gas Exposure Inputs',
      desc: 'Indoor toxic carbon monoxide, broadband VOC/solvent vapors, combustible LPG leaks, and ambient temperature & relative humidity.',
      metrics: [
        'Carbon Monoxide (CO)',
        'Broadband Air-Quality / VOC Trends',
        'Liquefied Petroleum Gas (LPG)',
        'DHT22 Ambient Temp (°C) & RH (%)',
      ],
      icon: <Wind className="w-4 h-4 text-slate-700" />,
      delayMs: 'Continuous Exposure',
    },
    {
      id: 'sensors',
      number: '02',
      name: 'Sensor Transduction Layer',
      subtitle: 'Electrochemical & SnO2 Catalysis',
      desc: 'Chemical modules convert gas partial pressures and ambient conditions into electrical outputs. Note: Chemical T90 sensor response is distinct from MCU decision latency.',
      metrics: [
        'ZE07-CO (0–500 ppm · T90 <= 60s)',
        'MQ-135 (10–1000 ppm target · >=48h preheat)',
        'MQ-6 (300–10k ppm LPG · >=48h preheat)',
        'DHT22 (-40 to +80°C ±0.5°C · D2)',
      ],
      icon: <Activity className="w-4 h-4 text-slate-700" />,
      delayMs: 'Sensor T90: up to 60 s',
    },
    {
      id: 'nano',
      number: '03',
      name: 'Arduino Nano (nano_node)',
      subtitle: 'Sensor Acquisition Node (5V ATmega328P)',
      desc: 'Acquires MQ-135 (A0), MQ-6 (A1), and DHT22 (D2); leaves A2–A5 floating solely to seed firmware RNG; streams over 115200 UART (D1 TX -> 5V/3.3V divider -> GPIO 3 RX0; D0 RX <- GPIO 1 TX0).',
      metrics: [
        'ATmega328P 5V Sensor Node',
        'A0 (MQ-135) · A1 (MQ-6) · D2 (DHT22)',
        'A2–A5 Floating (RNG Entropy Seed)',
        '115200 Serial -> dev_master UART0',
      ],
      icon: <Cpu className="w-4 h-4 text-slate-800" />,
      delayMs: '500 ms Frame Cycle',
    },
    {
      id: 'esp32',
      number: '04',
      name: 'ESP32 DevKit (dev_master)',
      subtitle: 'Local Processing, ST7789, Touch & Buzzer',
      desc: 'Fuses nano_node UART0 (3/1) + ZE07 UART2 (16/17), evaluates channel validity and warning states locally, drives ST7789 SPI (18/19/14/21, CS -1, BLK 3.3V), 5x TTP223 (25–33), and GPIO 13 buzzer.',
      metrics: [
        'UART0 (1/3), UART1 (22/23), UART2 (16/17)',
        'ST7789 SPI: SCK18 SDA19 DC14 RES21',
        '5x TTP223: 25, 26, 27, 32, 33 (Int. PD)',
        'GPIO 13 Local Buzzer (Offline)',
      ],
      icon: <ShieldCheck className="w-4 h-4 text-emerald-700" />,
      delayMs: '< 10 ms Design Target',
    },
    {
      id: 'gateway',
      number: '05',
      name: 'ESP32-CAM (cam_gateway)',
      subtitle: 'Wi-Fi Cloud & 1-Bit SD_MMC Gateway',
      desc: 'Receives UART1 on U0R (GPIO 3) / U0T (GPIO 1) @ 115200, writes local 1-bit SD_MMC records (14/15/2) while keeping Flash LED GPIO 4 forced OFF, and never initializes the camera sensor.',
      metrics: [
        'U0T GPIO1 / U0R GPIO3 (@ 115200 USB-UART)',
        '1-Bit SD_MMC: CLK 14, CMD 15, D0 2',
        'GPIO 4 Flash LED Forced OFF',
        'OV2640 Camera Never Initialized',
      ],
      icon: <HardDrive className="w-4 h-4 text-slate-700" />,
      delayMs: '5.55 s Median Export',
    },
    {
      id: 'supabase',
      number: '06',
      name: 'Supabase Cloud Persistence',
      subtitle: '33-Column Structured Telemetry Ledger',
      desc: 'Stores structured gas readings, sensor validity flags (co_valid..dht_valid), nano_online/ze07_online, system_degraded, thermal_latched, and event-loss counters (6,364 rows / 41 sessions exported).',
      metrics: [
        '6,364 Records · 41 Sessions Exported',
        '33-Column Structured Schema',
        'Realtime WebSocket Broadcast',
        'Read-Only Public Dashboard & CSV',
      ],
      icon: <Database className="w-4 h-4 text-slate-700" />,
      delayMs: 'Realtime WebSocket / Poll',
    },
    {
      id: 'mobile',
      number: '07',
      name: 'Android Companion App',
      subtitle: 'Remote Monitoring & Notification Client',
      desc: 'Displays synced environmental readings and node health flags. Remote push alert delivery requires backend FCM integration triggered from ingested hazard states.',
      metrics: [
        'Supabase Live Telemetry Sync',
        'CO / VOC Ind. / LPG / Climate Readouts',
        'FCM Client Support (Backend Push Req.)',
        'Direct Release APK Packaging',
      ],
      icon: <Smartphone className="w-4 h-4 text-slate-700" />,
      delayMs: 'Network-Dependent',
    },
  ];

  const current = layers[activeLayer];

  return (
    <div className="space-y-5">
      {/* Top 7-Stage Pipeline Ribbon */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 overflow-x-auto">
        <div className="flex items-center min-w-[700px] justify-between gap-1">
          {layers.map((layer, idx) => {
            const isSelected = activeLayer === idx;
            const isPast = idx < activeLayer;
            return (
              <React.Fragment key={layer.id}>
                <button
                  type="button"
                  onClick={() => setActiveLayer(idx)}
                  className={`relative flex flex-col items-center gap-1.5 px-3 py-2.5 rounded-xl text-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-slate-950'
                      : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="pipeline-active-stage"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-emerald-50/80 border border-emerald-700"
                      aria-hidden="true"
                    />
                  )}
                  <div
                    className={`relative z-10 w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                      isSelected ? 'bg-white text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {layer.icon}
                  </div>
                  <span className="relative z-10 text-[11px] font-semibold text-slate-900 whitespace-nowrap">
                    {layer.name.split(' ')[0]}
                  </span>
                  <span className="relative z-10 text-[11px] font-mono text-slate-500">Stage {layer.number}</span>
                </button>

                {idx < layers.length - 1 && (
                  <svg viewBox="0 0 28 12" className="w-7 h-3 shrink-0" aria-hidden="true">
                    <line
                      x1="0"
                      y1="6"
                      x2="24"
                      y2="6"
                      stroke={isPast || isSelected ? '#059669' : '#cbd5e1'}
                      strokeWidth="1.5"
                      className={isSelected ? 'sb-flow-dash' : undefined}
                    />
                    <polyline
                      points="19,2 25,6 19,10"
                      fill="none"
                      stroke={isPast || isSelected ? '#059669' : '#cbd5e1'}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Stage Details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-sans font-semibold text-emerald-700">
                Stage {current.number} of 07
              </span>
              <span className="text-slate-300">·</span>
              <span className="font-mono text-slate-500">{current.subtitle}</span>
            </div>

            <h3 className="text-2xl font-bold text-slate-950 tracking-tight">{current.name}</h3>

            <p className="text-slate-600 text-sm leading-relaxed">{current.desc}</p>

            <div className="space-y-2 pt-2">
              <span className="text-xs font-sans font-semibold text-slate-700 block">
                Stage Specifications
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {current.metrics.map((m, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800"
                  >
                    {m}
                  </div>
                ))}
              </div>
            </div>
          </div>

        <div className="lg:col-span-5 bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-4 text-xs font-mono">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 text-slate-500">
            <span className="font-bold text-slate-950">Stage Timing &amp; Boundary</span>
            <span className="text-emerald-700 font-semibold">f3.0rev4.0</span>
          </div>

          <div className="space-y-2.5 text-slate-600">
            <div className="flex justify-between">
              <span>Stage Timing</span>
              <span className="font-bold text-slate-950">{current.delayMs}</span>
            </div>
            <div className="flex justify-between">
              <span>Internet Dependent</span>
              <span
                className={`font-bold ${
                  ['env', 'sensors', 'nano', 'esp32'].includes(current.id)
                    ? 'text-emerald-700'
                    : 'text-slate-950'
                }`}
              >
                {['env', 'sensors', 'nano', 'esp32'].includes(current.id)
                  ? 'NO (Autonomous Local)'
                  : 'YES (Auxiliary Sync)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Frame Verification</span>
              <span className="text-slate-950">CRC-16 Verified</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs font-sans text-slate-600 leading-relaxed">
            {current.id === 'esp32'
              ? 'Note: < 10 ms refers to MCU decision & GPIO 13 driver trigger latency once a valid sensor packet arrives; chemical gas reaction still depends on ZE07/MQ physical response curves (up to 60 s T90).'
              : 'Distinct timing layers prevent sensor chemical equilibration time from being confused with microcontroller alarm latency.'}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setActiveLayer((prev) => Math.max(0, prev - 1))}
              disabled={activeLayer === 0}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-sans font-semibold transition-colors"
            >
              ← Previous Stage
            </button>
            <button
              type="button"
              onClick={() => setActiveLayer((prev) => Math.min(layers.length - 1, prev + 1))}
              disabled={activeLayer === layers.length - 1}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer font-sans font-semibold transition-colors"
            >
              Next Stage →
            </button>
          </div>
        </div>
      </motion.div>
      </AnimatePresence>
    </div>
  );
};
