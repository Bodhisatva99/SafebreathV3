import React, { useState } from 'react';
import {
  Wind,
  Activity,
  Cpu,
  Database,
  Smartphone,
  ChevronRight,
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
      name: 'Arduino Nano Sensor Node',
      subtitle: '16-Sample ADC Averaging & DHT22',
      desc: 'Executes 16-sample ADC averaging on A0 (MQ-135) & A1 (MQ-6) and reads DHT22 on D2, streaming over crossed 115200 UART (D1 TX -> ESP32 GPIO 3 RX; D0 RX <- GPIO 1 TX).',
      metrics: [
        'ATmega328P 16 MHz Sensor Node',
        '16-Sample ADC Averaging',
        'MQ-135 (A0), MQ-6 (A1), DHT22 (D2)',
        '115200 Baud -> ESP32 UART0 (1/3)',
      ],
      icon: <Cpu className="w-4 h-4 text-slate-800" />,
      delayMs: '500 ms Frame Cycle',
    },
    {
      id: 'esp32',
      number: '04',
      name: 'ESP32 DevKit Main Controller',
      subtitle: 'UART0/1/2 Fusion · ST7789 · 5x TTP223',
      desc: 'Fuses Nano UART0 (GPIO 3/1) + ZE07 UART2 (GPIO 16/17), drives ST7789 240x240 TFT (18/19/14/21, CS -1), scans 5x TTP223 active-HIGH buttons (25/26/27/32/33), triggers GPIO 13 buzzer, and relays via UART1 (22/23).',
      metrics: [
        '3x UARTs: 1/3 (Nano), 22/23 (CAM), 16/17 (CO)',
        'ST7789 SPI: SCK18 MOSI19 DC14 RST21',
        '5x TTP223: 25, 26, 27, 32, 33',
        'Offline Buzzer Alarm on GPIO 13',
      ],
      icon: <ShieldCheck className="w-4 h-4 text-emerald-700" />,
      delayMs: '< 10 ms Design Target',
    },
    {
      id: 'gateway',
      number: '05',
      name: 'ESP32-CAM Gateway',
      subtitle: '1-Bit SD_MMC & Cloud Gateway (No esp_camera)',
      desc: 'Receives UART telemetry on GPIO 3 (RX) / GPIO 1 (TX) @ 115200 baud, initializes MicroSD in 1-bit mode (CLK 14, CMD 15, DATA0 2), and handles Supabase cloud sync without esp_camera.',
      metrics: [
        'Crossed UART (1 TX / 3 RX @ 115200)',
        '1-Bit SD_MMC (CLK 14, CMD 15, D0 2)',
        'esp_camera Not Initialized in F3.0',
        '802.11 b/g/n Wi-Fi Cloud Sync',
      ],
      icon: <HardDrive className="w-4 h-4 text-slate-700" />,
      delayMs: 'Periodic Cloud Sync',
    },
    {
      id: 'supabase',
      number: '06',
      name: 'Supabase Cloud Persistence',
      subtitle: 'PostgreSQL Telemetry Ledger',
      desc: 'Persists sensor readings, sequence IDs, controller health flags (co_valid, voc_valid, lpg_valid, dht_valid, nano_online, ze07_online), and alarm states.',
      metrics: [
        'PostgreSQL Ledger Storage',
        'Realtime WebSocket Broadcast',
        'Audit History & CSV Export',
        'Read-Only Public Dashboard View',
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
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 overflow-x-auto">
        <div className="flex items-center min-w-[680px] justify-between">
          {layers.map((layer, idx) => {
            const isSelected = activeLayer === idx;
            return (
              <React.Fragment key={layer.id}>
                <button
                  type="button"
                  onClick={() => setActiveLayer(idx)}
                  className={`flex flex-col items-center gap-1.5 px-3 py-2.5 rounded-xl text-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50/70 border border-emerald-700 text-slate-950'
                      : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      isSelected ? 'bg-white text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {layer.icon}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-900 whitespace-nowrap">
                    {layer.name.split(' ')[0]}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">Stage {layer.number}</span>
                </button>

                {idx < layers.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Stage Details */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <span className="font-bold text-emerald-700 uppercase tracking-wider">
              Stage {current.number} of 07
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-500 uppercase tracking-wider">{current.subtitle}</span>
          </div>

          <h3 className="text-2xl font-bold text-slate-950 tracking-tight">{current.name}</h3>

          <p className="text-slate-600 text-sm leading-relaxed">{current.desc}</p>

          <div className="space-y-2 pt-2">
            <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider block">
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
            <span className="font-bold text-slate-950">STAGE TIMING &amp; BOUNDARY</span>
            <span className="text-emerald-700 font-semibold">FIRMWARE F3.0</span>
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
      </div>
    </div>
  );
};
