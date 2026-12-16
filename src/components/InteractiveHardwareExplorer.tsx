import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HARDWARE_COMPONENTS } from '../data/hardwareData';
import {
  Cpu,
  Activity,
  Layers,
  HardDrive,
  Wifi,
  Volume2,
  Monitor,
  Fingerprint,
} from 'lucide-react';

export const InteractiveHardwareExplorer: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('esp32-devkit');

  const selectedComponent =
    HARDWARE_COMPONENTS.find((c) => c.id === selectedId) || HARDWARE_COMPONENTS[0];

  const getComponentIcon = (category: string) => {
    switch (category) {
      case 'sensor':
        return <Activity className="w-4 h-4 text-slate-700" />;
      case 'controller':
        return <Cpu className="w-4 h-4 text-slate-800" />;
      case 'gateway':
        return <Wifi className="w-4 h-4 text-slate-700" />;
      case 'display':
        return <Monitor className="w-4 h-4 text-slate-700" />;
      case 'input':
        return <Fingerprint className="w-4 h-4 text-slate-700" />;
      case 'actuator':
        return <Volume2 className="w-4 h-4 text-slate-700" />;
      case 'storage':
        return <HardDrive className="w-4 h-4 text-slate-700" />;
      default:
        return <Layers className="w-4 h-4 text-slate-600" />;
    }
  };

  const traceActive = (ids: string[]) =>
    ids.includes(selectedId) || selectedId === 'esp32-devkit';

  return (
    <div className="space-y-5">
      {/* Component Selector Bar */}
      <div className="flex flex-wrap items-center gap-1 p-1.5 bg-slate-100 rounded-xl border border-slate-200">
        {HARDWARE_COMPONENTS.map((item) => {
          const isSelected = item.id === selectedId;
          return (
            <motion.button
              type="button"
              key={item.id}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSelectedId(item.id)}
              className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'text-slate-950 font-semibold'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-white/60'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="hardware-explorer-chip"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 bg-white rounded-lg shadow-xs"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {getComponentIcon(item.category)}
                <span>{item.name}</span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Main Topology Map + Detailed Spec Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive PCB Interconnect Bus Diagram */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pb-3 border-b border-slate-200">
            <span className="font-sans font-semibold text-slate-900">
              Hardware Bus Topology · Firmware f3.0rev4.0
            </span>
            <span className="font-mono text-[11px] text-slate-500">Click node to trace active signal path</span>
          </div>

          <div className="space-y-1">
            {/* Layer 01: Sensors */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono text-slate-500 flex items-center justify-between">
                <span className="font-semibold text-slate-700">01. Sensing Front-End</span>
                <span className="text-slate-700 font-medium">UART2 / 32x ADC / Single-Wire</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {['ze07-co', 'mq-135', 'mq-6', 'dht22'].map((id) => {
                  const comp = HARDWARE_COMPONENTS.find((c) => c.id === id)!;
                  const isCurrent = comp.id === selectedId;
                  return (
                    <button
                      type="button"
                      key={id}
                      onClick={() => setSelectedId(id)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-emerald-700 bg-emerald-50/60 ring-1 ring-emerald-700/20'
                          : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-slate-900 truncate pr-1">
                          {comp.id === 'dht22' ? 'DHT22' : comp.name}
                        </span>
                        {getComponentIcon(comp.category)}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono truncate">
                        {id === 'ze07-co'
                          ? 'UART2 (9600)'
                          : id === 'mq-135'
                          ? 'Nano A0 (32x)'
                          : id === 'mq-6'
                          ? 'Nano A1 (32x)'
                          : 'Nano D2'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SVG Interconnect Layer 01 -> Layer 02 */}
            <svg viewBox="0 0 600 54" className="w-full h-14 overflow-visible" aria-hidden="true">
              {/* ZE07-CO -> ESP32 right side (UART2 16/17) */}
              <path
                d="M 75 0 L 75 18 L 430 18 L 430 54"
                fill="none"
                stroke={traceActive(['ze07-co']) ? '#059669' : '#cbd5e1'}
                strokeWidth={traceActive(['ze07-co']) ? '2' : '1.4'}
                className={traceActive(['ze07-co']) ? 'sb-flow-dash' : undefined}
              />
              <text x="255" y="13" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                ZE07 UART2 (GPIO 16 RX / 17 TX · 9600)
              </text>

              {/* MQ-135 (A0), MQ-6 (A1), DHT22 (D2) -> Arduino Nano */}
              <path
                d="M 225 0 L 225 32 L 155 32 L 155 54"
                fill="none"
                stroke={traceActive(['mq-135', 'arduino-nano']) ? '#059669' : '#cbd5e1'}
                strokeWidth={traceActive(['mq-135', 'arduino-nano']) ? '2' : '1.4'}
                className={traceActive(['mq-135', 'arduino-nano']) ? 'sb-flow-dash' : undefined}
              />
              <path
                d="M 375 0 L 375 34 L 185 34 L 185 54"
                fill="none"
                stroke={traceActive(['mq-6', 'arduino-nano']) ? '#059669' : '#cbd5e1'}
                strokeWidth={traceActive(['mq-6', 'arduino-nano']) ? '2' : '1.4'}
                className={traceActive(['mq-6', 'arduino-nano']) ? 'sb-flow-dash' : undefined}
              />
              <path
                d="M 525 0 L 525 38 L 215 38 L 215 54"
                fill="none"
                stroke={traceActive(['dht22', 'arduino-nano']) ? '#0284c7' : '#cbd5e1'}
                strokeWidth={traceActive(['dht22', 'arduino-nano']) ? '2' : '1.4'}
                className={traceActive(['dht22', 'arduino-nano']) ? 'sb-flow-dash' : undefined}
              />
              <circle cx="430" cy="50" r="2.5" fill={traceActive(['ze07-co']) ? '#059669' : '#cbd5e1'} />
              <circle cx="155" cy="50" r="2.5" fill={traceActive(['mq-135', 'arduino-nano']) ? '#059669' : '#cbd5e1'} />
            </svg>

            {/* Layer 02: Controllers */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono text-slate-500 flex items-center justify-between">
                <span className="font-semibold text-slate-700">02. Distributed Controller Bus</span>
                <span className="text-slate-700 font-medium">nano_node UART0 &harr; dev_master (5V⇄3.3V)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative">
                {['arduino-nano', 'esp32-devkit'].map((id) => {
                  const comp = HARDWARE_COMPONENTS.find((c) => c.id === id)!;
                  const isCurrent = comp.id === selectedId;
                  return (
                    <button
                      type="button"
                      key={id}
                      onClick={() => setSelectedId(id)}
                      className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-slate-950 bg-slate-950 text-white'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`font-bold text-sm ${isCurrent ? 'text-white' : 'text-slate-950'}`}>
                          {comp.name}
                        </span>
                        <Cpu className={`w-4 h-4 ${isCurrent ? 'text-emerald-400' : 'text-slate-600'}`} />
                      </div>
                      <div className={`text-xs ${isCurrent ? 'text-slate-300' : 'text-slate-600'}`}>
                        {id === 'arduino-nano'
                          ? 'A0/A1 + DHT22 D2 · A2–A5 Floating RNG · 115200'
                          : 'UART0/1/2 · ST7789 SPI · 5x Touch · Buzzer G13'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SVG Interconnect Layer 02 -> Layer 03 */}
            <svg viewBox="0 0 600 50" className="w-full h-12 overflow-visible" aria-hidden="true">
              {/* ESP32 Center Hub down to 5 downstream peripherals */}
              <path
                d="M 430 0 L 430 16 M 60 16 L 540 16"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <text x="190" y="11" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                SPI (18/19/14/21) · 5x TOUCH (25–33) · SIREN (13) · UART1 (22/23)
              </text>
              {[
                { id: 'st7789', x: 60 },
                { id: 'ttp223-array', x: 180 },
                { id: 'buzzer', x: 300 },
                { id: 'esp32-cam', x: 420 },
                { id: 'microsd', x: 540 },
              ].map((branch) => {
                const active = traceActive([branch.id]);
                return (
                  <g key={branch.id}>
                    <line
                      x1={branch.x}
                      y1="16"
                      x2={branch.x}
                      y2="50"
                      stroke={active ? '#059669' : '#cbd5e1'}
                      strokeWidth={active ? '2' : '1.4'}
                      className={active ? 'sb-flow-dash' : undefined}
                    />
                    <circle cx={branch.x} cy="46" r="2.5" fill={active ? '#059669' : '#cbd5e1'} />
                  </g>
                );
              })}
            </svg>

            {/* Layer 03: Outputs, Touch UI & Storage */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono text-slate-500 flex items-center justify-between">
                <span className="font-semibold text-slate-700">03. HMI, Buzzer, cam_gateway &amp; 1S4P Storage</span>
                <span className="text-slate-700 font-medium">SPI / Active-HIGH / 1-Bit SD_MMC</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {['st7789', 'ttp223-array', 'buzzer', 'esp32-cam', 'microsd'].map((id) => {
                  const comp = HARDWARE_COMPONENTS.find((c) => c.id === id)!;
                  const isCurrent = comp.id === selectedId;
                  return (
                    <motion.button
                      type="button"
                      key={id}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedId(id)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-emerald-700 bg-emerald-50/60 ring-1 ring-emerald-700/20'
                          : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100/80 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-slate-900 truncate pr-1">
                          {comp.id === 'st7789' ? '1.3" ST7789' : comp.id === 'ttp223-array' ? '5x TTP223' : comp.name}
                        </span>
                        {getComponentIcon(comp.category)}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono truncate">
                        {comp.busType.split(' ')[0]}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Clean Component Inspector */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <span className="text-xs font-sans font-semibold text-slate-500">
              Component Specification
            </span>
            <span className="text-[11px] font-mono text-slate-600 capitalize font-semibold">
              {selectedComponent.category}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedComponent.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="space-y-5"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {getComponentIcon(selectedComponent.category)}
                  <h3 className="text-lg font-bold text-slate-950">{selectedComponent.name}</h3>
                </div>
                <p className="text-xs text-slate-500 font-medium">{selectedComponent.title}</p>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed pt-1">
                {selectedComponent.role}
              </p>

              <div className="divide-y divide-slate-100 border-t border-b border-slate-200 font-mono text-xs">
                <div className="py-3 flex flex-col gap-0.5">
                  <span className="text-[11px] font-sans text-slate-500 font-medium">Signal Output</span>
                  <span className="font-semibold text-slate-900 text-xs">
                    {selectedComponent.dataProduced}
                  </span>
                </div>

                <div className="py-3 flex flex-col gap-0.5">
                  <span className="text-[11px] font-sans text-slate-500 font-medium">Hardware Target</span>
                  <span className="font-semibold text-emerald-700 text-xs">
                    {selectedComponent.dataDestination}
                  </span>
                </div>

                <div className="py-3 flex flex-col gap-0.5">
                  <span className="text-[11px] font-sans text-slate-500 font-medium">Electrical Bus</span>
                  <span className="font-semibold text-slate-900 text-xs">
                    {selectedComponent.busType}
                  </span>
                </div>
              </div>

              <div className="text-xs">
                <span className="text-[11px] font-sans font-medium text-slate-500 block mb-1.5">
                  Operating Parameters
                </span>
                <p className="text-[11px] font-mono text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200 leading-relaxed">
                  {selectedComponent.specs}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
