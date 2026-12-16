import React, { useState } from 'react';
import { Download, Check } from 'lucide-react';
import { triggerTextDownload } from '../lib/downloadHelper';
import {
  BILL_OF_MATERIALS,
  ECONOMICS_SUMMARY,
  HARDWARE_PINS,
  SYSTEM_SPECS,
} from '../data/hardwareData';

type BoardFilter = 'all' | 'esp32' | 'nano' | 'cam';

export const TechnicalSpecsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'pinout' | 'specs' | 'calibration' | 'controllers' | 'packet' | 'bom'
  >('pinout');
  const [boardFilter, setBoardFilter] = useState<BoardFilter>('all');
  const [calculatorAdc, setCalculatorAdc] = useState<number>(95);
  const [calcSensor, setCalcSensor] = useState<'mq135' | 'mq6'>('mq135');
  const [exportedPkg, setExportedPkg] = useState<boolean>(false);

  const baselineADC = calcSensor === 'mq135' ? 49.81 : 14.82;
  const vOut = (calculatorAdc / 1023.0) * 5.0;
  const loadRL = 1.0;
  const rSensor = vOut > 0.05 ? ((5.0 - vOut) / vOut) * loadRL : 999;
  const vOutBase = (baselineADC / 1023.0) * 5.0;
  const r0 = ((5.0 - vOutBase) / vOutBase) * loadRL;
  const rsR0Ratio = r0 > 0 ? rSensor / r0 : 1;
  const estimatedPpm =
    calcSensor === 'mq135'
      ? Math.max(10, Math.round(116.6 * Math.pow(Math.max(0.1, rsR0Ratio), -2.76)))
      : Math.max(50, Math.round(1000 * Math.pow(Math.max(0.1, rsR0Ratio), -2.15)));

  const totalUsd = BILL_OF_MATERIALS.reduce((sum, item) => sum + item.estimatedCostUsd, 0);
  const totalInr = BILL_OF_MATERIALS.reduce((sum, item) => sum + item.estimatedCostInr, 0);

  const filteredPins = HARDWARE_PINS.filter((row) => {
    if (boardFilter === 'esp32') return row.board.includes('DevKit');
    if (boardFilter === 'nano') return row.board.includes('Nano');
    if (boardFilter === 'cam') return row.board.includes('ESP32-CAM');
    return true;
  });

  const handleDownloadEngineeringDoc = () => {
    const doc = {
      project: 'SafeBreath V3',
      hardwareRevision: SYSTEM_SPECS.version,
      generatedAt: new Date().toISOString(),
      pinoutF3_0: HARDWARE_PINS,
      sensorSpecifications: SYSTEM_SPECS.thresholds,
      economicsInr: ECONOMICS_SUMMARY,
      billOfMaterials: BILL_OF_MATERIALS,
    };
    if (
      triggerTextDownload(
        'safebreath-v3-f3.0rev4.0-engineering-package.json',
        JSON.stringify(doc, null, 2),
        'application/json'
      )
    ) {
      setExportedPkg(true);
      window.setTimeout(() => setExportedPkg(false), 2500);
    }
  };

  return (
    <div id="pinout" className="scroll-mt-20 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-8">
      {/* Header + Document Package Download + Segmented Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="text-xs font-sans font-semibold text-emerald-700">
              Engineering Document &amp; Spec Center · Firmware f3.0rev4.0
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-slate-950 mt-1">
              f3.0rev4.0 GPIO Pinout Matrix, Datasheet Spec Sheet &amp; Reference BOM
            </h3>
          </div>

          <button
            type="button"
            onClick={handleDownloadEngineeringDoc}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-950 border border-slate-200 transition-colors self-start sm:self-auto cursor-pointer"
          >
            {exportedPkg ? (
              <Check className="w-3.5 h-3.5 text-emerald-700" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{exportedPkg ? 'Spec Package Exported' : 'Export f3.0rev4.0 Spec Package (JSON)'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 w-full">
          <button
            type="button"
            onClick={() => setActiveTab('pinout')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'pinout' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            GPIO Pinout Reference
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'specs' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Product &amp; Datasheet Specs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('calibration')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'calibration' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Calibration &amp; Rs/R0 Math
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('controllers')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'controllers' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Controller Pin Roles
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('packet')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'packet' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            UART &amp; Serial Matrix
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bom')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'bom' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            INR BOM (₹{totalInr.toLocaleString('en-IN')})
          </button>
        </div>
      </div>

      {/* Tab 0: Complete GPIO Pinout Reference (Firmware f3.0rev4.0) */}
      {activeTab === 'pinout' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
              {[
                { id: 'all' as BoardFilter, label: `All Boards (${HARDWARE_PINS.length})` },
                { id: 'esp32' as BoardFilter, label: `dev_master (${HARDWARE_PINS.filter((r) => r.board.includes('DevKit')).length})` },
                { id: 'nano' as BoardFilter, label: `nano_node (${HARDWARE_PINS.filter((r) => r.board.includes('Nano')).length})` },
                { id: 'cam' as BoardFilter, label: `cam_gateway (${HARDWARE_PINS.filter((r) => r.board.includes('ESP32-CAM')).length})` },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBoardFilter(b.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    boardFilter === b.id
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono text-emerald-700 font-semibold">
              Extracted from Firmware f3.0rev4.0 Source
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px]">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Board</th>
                  <th className="py-3.5 px-4 font-semibold">Function</th>
                  <th className="py-3.5 px-4 font-semibold">GPIO / Pin</th>
                  <th className="py-3.5 px-4 font-semibold">Connection</th>
                  <th className="py-3.5 px-4 font-semibold">Bus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-900">
                {filteredPins.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-950 whitespace-nowrap">
                      {row.board}
                    </td>
                    <td className="py-3 px-4">{row.function}</td>
                    <td className="py-3 px-4 font-bold text-emerald-700 whitespace-nowrap tabular-nums">
                      {row.pin}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{row.connection}</td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">{row.bus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 1: Datasheet vs Measured vs Design-Target Spec Sheet */}
      {activeTab === 'specs' && (
        <div className="space-y-5">
          <div className="text-xs text-slate-600 leading-relaxed">
            Explicit separation between manufacturer datasheet bounds, embedded firmware limits, and pending bench verification measurements:
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px]">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Channel / Component</th>
                  <th className="py-3.5 px-4 font-semibold">Datasheet Spec</th>
                  <th className="py-3.5 px-4 font-semibold">Warm-Up / Preheat</th>
                  <th className="py-3.5 px-4 font-semibold">Response vs MCU Latency</th>
                  <th className="py-3.5 px-4 font-semibold">Known Limitations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-900">
                <tr>
                  <td className="py-3 px-4 font-bold">Winsen ZE07-CO</td>
                  <td className="py-3 px-4">0–500 ppm (0.1 ppm res) · 5–12V DC (Factory calibrated)</td>
                  <td className="py-3 px-4">Warm-up &le; 3 min</td>
                  <td className="py-3 px-4">T90 &le; 60 s (datasheet) · &lt; 10 ms MCU design target</td>
                  <td className="py-3 px-4 font-sans text-slate-600">Cross-sensitivity to H2/alcohol; prototype chamber error pending</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold">Hanwei MQ-135</td>
                  <td className="py-3 px-4">10–1,000 ppm (target gas) · RL = 1.0 kΩ (Normalized)</td>
                  <td className="py-3 px-4">&ge; 48 h initial burn-in · 180 s zero</td>
                  <td className="py-3 px-4">16-sample ADC averaging (Nano A0)</td>
                  <td className="py-3 px-4 font-sans text-slate-600">Relative VOC indicator only; no compound-specific calibration</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold">Hanwei MQ-6</td>
                  <td className="py-3 px-4">300–10,000 ppm Propane/LPG · RL = 1.0 kΩ (Normalized)</td>
                  <td className="py-3 px-4">&ge; 48 h initial preheat conditioning</td>
                  <td className="py-3 px-4">16-sample ADC avg (Nano A1) · Warn &gt;500 / Danger &gt;1500</td>
                  <td className="py-3 px-4 font-sans text-slate-600">Curve fit unvalidated vs reference propane/LPG test gas</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold">Aosong DHT22 (AM2302)</td>
                  <td className="py-3 px-4">-40 to +80 °C (±0.5 °C) · 0–100 % RH (±2 %)</td>
                  <td className="py-3 px-4">&lt; 2 s power stabilization</td>
                  <td className="py-3 px-4">Single-wire frame on Nano D2 (f3.0rev4.0)</td>
                  <td className="py-3 px-4 font-sans text-slate-600">Upgraded from DHT11; ambient indicator only, not a fire detector</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold">1.3&quot; ST7789 IPS + 5x TTP223</td>
                  <td className="py-3 px-4">240x240 GMT130-v1.0 SPI + 5x Active-HIGH Keys (Int. Pulldown)</td>
                  <td className="py-3 px-4">&lt; 0.5 s capacitive auto-cal</td>
                  <td className="py-3 px-4">SPI (18/19/14/21, CS -1) · Touch (25/26/27/32/33)</td>
                  <td className="py-3 px-4 font-sans text-slate-600">f3.0rev4.0 upgrade from SSD1306 OLED &amp; 2 touch inputs; BLK @ 3.3V</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold">TMB12A05 Buzzer</td>
                  <td className="py-3 px-4">5V active buzzer · 85 dB @ 10 cm (datasheet rating)</td>
                  <td className="py-3 px-4">Instantaneous</td>
                  <td className="py-3 px-4">&lt; 10 ms ESP32 GPIO 13 decision target</td>
                  <td className="py-3 px-4 font-sans text-slate-600">Prototype SPL meter measurement pending</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold">ESP32-CAM MicroSD</td>
                  <td className="py-3 px-4">1-Bit SD_MMC (CLK 14, CMD 15, DATA0 2)</td>
                  <td className="py-3 px-4">Mount on boot</td>
                  <td className="py-3 px-4">115200 baud UART (U0T 1 / U0R 3) &harr; dev_master (23/22)</td>
                  <td className="py-3 px-4 font-sans text-slate-600">OV2640 never initialized; GPIO 4 flash LED forced OFF</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Calibration */}
      {activeTab === 'calibration' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-mono text-slate-500 block">MQ-135 Runtime Baseline</span>
              <div className="text-3xl font-bold font-mono text-slate-950 tabular-nums">49.81 ADC</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Clean-air baseline sampled after 180 s runtime warm-up (following initial &ge; 48 h manufacturer burn-in).
              </p>
            </div>

            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-mono text-slate-500 block">MQ-6 Runtime Baseline</span>
              <div className="text-3xl font-bold font-mono text-slate-950 tabular-nums">14.82 ADC</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Clean-air baseline across RL = 1.0 kΩ (datasheet propane span 300–10,000 ppm; target-gas curve calibration pending).
              </p>
            </div>

            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-mono text-slate-500 block">Load Resistor RL</span>
              <div className="text-3xl font-bold font-mono text-slate-950 tabular-nums">1.0 kΩ</div>
              <p className="text-xs text-slate-600 leading-relaxed">
                1% metal film load resistor converting SnO2 resistance change into a 0.0–5.0V ADC voltage divider.
              </p>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h4 className="text-base font-bold text-slate-950">
                    Resistance Ratio &amp; Unvalidated Model Explorer
                  </h4>
                  <span className="text-[11px] font-mono font-semibold text-amber-700">
                    ○ Unvalidated Datasheet Curve Estimate
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Exact electrical resistance (Rs) and clean-air ratio (Rs/R0) are computed from 10-bit ADC readings. Projected ppm/indicator figures use preliminary datasheet power-law constants and are NOT laboratory-calibrated measurements until checked against certified reference gases.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-slate-200 self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setCalcSensor('mq135');
                    setCalculatorAdc(95);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    calcSensor === 'mq135'
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  MQ-135 (A0)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCalcSensor('mq6');
                    setCalculatorAdc(85);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    calcSensor === 'mq6'
                      ? 'bg-slate-950 text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  MQ-6 (A1)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="space-y-2.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-600">10-Bit ADC Input</span>
                    <span className="font-bold text-slate-950 tabular-nums">
                      {calculatorAdc} ADC ({vOut.toFixed(2)} V)
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="800"
                    value={calculatorAdc}
                    onChange={(e) => setCalculatorAdc(Number(e.target.value))}
                    aria-label="10-bit ADC input level"
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-500">
                    <span>10 ADC (High Rs)</span>
                    <span>Baseline R0: {baselineADC} ADC</span>
                    <span>800 ADC (Low Rs)</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center font-mono text-xs">
                  <div className="p-3.5 rounded-lg bg-white border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Sensor Rs</span>
                    <span className="font-bold text-slate-950 text-sm mt-0.5 block tabular-nums">
                      {rSensor.toFixed(2)} kΩ
                    </span>
                  </div>
                  <div className="p-3.5 rounded-lg bg-white border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Ratio Rs/R0</span>
                    <span className="font-bold text-emerald-700 text-sm mt-0.5 block tabular-nums">
                      {rsR0Ratio.toFixed(3)}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-lg bg-white border border-amber-200">
                    <span className="text-[11px] text-amber-800 block">Model Est. (Unval.)</span>
                    <span className="font-bold text-amber-950 text-sm mt-0.5 block tabular-nums">
                      {estimatedPpm} {calcSensor === 'mq135' ? 'ind.' : 'est.'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Live Power-Law Response Curve SVG */}
              <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="font-semibold text-slate-800">
                    {calcSensor === 'mq135' ? 'MQ-135 (A0)' : 'MQ-6 (A1)'} Unvalidated Power-Law Transfer Curve
                  </span>
                  <span className="text-slate-500">ADC 10..800</span>
                </div>
                {(() => {
                  const w = 360;
                  const h = 112;
                  const maxScale = calcSensor === 'mq135' ? 1200 : 10000;
                  const samplePpm = (adc: number) => {
                    const v = (adc / 1023.0) * 5.0;
                    const rs = v > 0.05 ? ((5.0 - v) / v) * loadRL : 999;
                    const ratio = r0 > 0 ? rs / r0 : 1;
                    const est =
                      calcSensor === 'mq135'
                        ? Math.max(10, 116.6 * Math.pow(Math.max(0.1, ratio), -2.76))
                        : Math.max(50, 1000 * Math.pow(Math.max(0.1, ratio), -2.15));
                    return Math.min(maxScale, est);
                  };
                  const xFor = (adc: number) => ((adc - 10) / 790) * (w - 20) + 10;
                  const yFor = (val: number) => {
                    const logNorm = Math.log10(Math.max(10, val)) / Math.log10(maxScale);
                    return h - 12 - Math.min(1, Math.max(0, logNorm)) * (h - 24);
                  };
                  const pts = Array.from({ length: 40 }, (_, idx) => {
                    const adc = 10 + (idx / 39) * 790;
                    return `${xFor(adc).toFixed(1)},${yFor(samplePpm(adc)).toFixed(1)}`;
                  }).join(' ');
                  const activeX = xFor(calculatorAdc);
                  const activeY = yFor(Math.min(maxScale, estimatedPpm));
                  const baseLineX = xFor(baselineADC);
                  return (
                    <svg
                      viewBox={`0 0 ${w} ${h}`}
                      className="w-full h-28"
                      role="img"
                      aria-label={`Transfer curve for ${calcSensor.toUpperCase()} showing ADC ${calculatorAdc} at ${estimatedPpm}`}
                    >
                      <line x1={10} y1={h - 12} x2={w - 10} y2={h - 12} stroke="#e2e8f0" strokeWidth="1" />
                      <line x1={10} y1={12} x2={w - 10} y2={12} stroke="#f1f5f9" strokeWidth="1" />
                      <line
                        x1={baseLineX}
                        y1={10}
                        x2={baseLineX}
                        y2={h - 12}
                        stroke="#94a3b8"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      <text x={baseLineX + 4} y={20} fill="#64748b" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                        R0 ({baselineADC})
                      </text>
                      <polyline
                        fill="none"
                        stroke="#047857"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={pts}
                      />
                      <line
                        x1={activeX}
                        y1={10}
                        x2={activeX}
                        y2={h - 12}
                        stroke="#b45309"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                      />
                      <circle cx={activeX} cy={activeY} r="4.5" fill="#b45309" stroke="#ffffff" strokeWidth="1.5" />
                    </svg>
                  );
                })()}
                <div className="flex justify-between text-[11px] font-mono text-slate-500">
                  <span>Dashed gray: clean-air R0 reference</span>
                  <span className="text-amber-700 font-semibold">
                    Active: {calculatorAdc} ADC → {rsR0Ratio.toFixed(2)} Rs/R0
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Controllers with Explicit f3.0rev4.0 GPIO Pin Mappings */}
      {activeTab === 'controllers' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div>
              <span className="text-xs font-mono text-emerald-700 font-semibold">Node 01 · nano_node</span>
              <h4 className="text-lg font-bold text-slate-950 mt-0.5">Arduino Nano (5V)</h4>
              <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                Samples MQ-135 (A0), MQ-6 (A1), and DHT22 (D2); leaves A2–A5 floating for RNG seeding; streams @ 115200 baud to dev_master.
              </p>
            </div>
            <div className="space-y-1.5 pt-3 border-t border-slate-200 text-[11px] font-mono">
              <div className="flex justify-between"><span className="text-slate-600">MQ-135 Analog Out</span><strong className="text-slate-950">A0</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">MQ-6 Analog Out</span><strong className="text-slate-950">A1</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">DHT22 1-Wire Data</span><strong className="text-slate-950">D2</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">RNG Seed (Floating)</span><strong className="text-amber-700">A2–A5 (NC)</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">UART (115200 · 5V→3.3V)</span><strong className="text-emerald-700">D1 TX / D0 RX</strong></div>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div>
              <span className="text-xs font-mono text-emerald-700 font-semibold">Node 02 · dev_master</span>
              <h4 className="text-lg font-bold text-slate-950 mt-0.5">ESP32 DevKit (3.3V)</h4>
              <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                3 Hardware UARTs (Nano UART0, CAM UART1, ZE07 UART2), ST7789 240×240 TFT, 5× TTP223 touch keys, and buzzer GPIO 13.
              </p>
            </div>
            <div className="space-y-1.5 pt-3 border-t border-slate-200 text-[11px] font-mono">
              <div className="flex justify-between"><span className="text-slate-600">ST7789 (SCK/SDA/DC/RES)</span><strong className="text-slate-950">18/19/14/21 (CS -1)</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">5× TTP223 (U/D/L/R/SEL)</span><strong className="text-slate-950">25,26,27,32,33</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">Buzzer (High/Low)</span><strong className="text-slate-950">GPIO 13</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">Nano UART0 (USB Shared)</span><strong className="text-amber-700">RX0: 3 / TX0: 1</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">CAM UART1 (115200)</span><strong className="text-slate-950">RX1: 23 / TX1: 22</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">ZE07 UART2 (9600)</span><strong className="text-emerald-700">RX2: 16 / TX2: 17</strong></div>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div>
              <span className="text-xs font-mono text-emerald-700 font-semibold">Node 03 · cam_gateway</span>
              <h4 className="text-lg font-bold text-slate-950 mt-0.5">ESP32-CAM Gateway</h4>
              <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                Wi-Fi cloud sync and 1-bit SD_MMC logger. OV2640 camera is never initialized; GPIO 4 onboard flash LED stays forced OFF.
              </p>
            </div>
            <div className="space-y-1.5 pt-3 border-t border-slate-200 text-[11px] font-mono">
              <div className="flex justify-between"><span className="text-slate-600">Master UART (USB Shared)</span><strong className="text-amber-700">U0T: 1 / U0R: 3</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">MicroSD (1-Bit Mode)</span><strong className="text-slate-950">CLK14 CMD15 D0:2</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">Flash LED</span><strong className="text-slate-950">GPIO 4 (Forced OFF)</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">OV2640 Camera</span><strong className="text-slate-500">Never Initialized</strong></div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Crossed Serial & Packet Architecture (f3.0rev4.0) */}
      {activeTab === 'packet' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed space-y-1.5">
            <div className="font-mono font-bold text-slate-950">
              f3.0rev4.0 Crossed Serial Routing &amp; Wiring Safety Checks
            </div>
            <p>
              <strong className="text-slate-950">1. nano_node &harr; dev_master UART0 (115200 baud):</strong> Nano D1 (TX) &rarr; ESP32 GPIO 3 (RX0) via 5V&rarr;3.3V divider/level shifter; ESP32 GPIO 1 (TX0) &rarr; Nano D0 (RX). Runs on USB-UART pins — unplug wires to flash or monitor.
            </p>
            <p>
              <strong className="text-slate-950">2. ZE07-CO &harr; dev_master UART2 (9600 baud):</strong> ZE07 TX &rarr; ESP32 GPIO 16 (RX2); ZE07 RX &rarr; ESP32 GPIO 17 (TX2).
            </p>
            <p>
              <strong className="text-slate-950">3. dev_master UART1 &harr; cam_gateway (115200 baud):</strong> ESP32 GPIO 22 (TX1) &rarr; CAM GPIO 3 (U0R); CAM GPIO 1 (U0T) &rarr; ESP32 GPIO 23 (RX1). Also runs on CAM USB-UART pins (unplug to flash/monitor); all 3 boards share common GND.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px]">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Offset</th>
                  <th className="py-3.5 px-4 font-semibold">Field</th>
                  <th className="py-3.5 px-4 font-semibold">Type</th>
                  <th className="py-3.5 px-4 font-semibold">Source &amp; Encoding Purpose (ESP32 UART1 &rarr; CAM)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-900">
                <tr><td className="py-3 px-4 font-semibold text-emerald-700">0x00–0x01</td><td className="py-3 px-4 font-bold">SYNC_HEADER</td><td className="py-3 px-4 text-slate-500">uint16_t</td><td className="py-3 px-4">Magic marker 0xAA55 generated by ESP32 Master</td></tr>
                <tr><td className="py-3 px-4 font-semibold text-emerald-700">0x02–0x03</td><td className="py-3 px-4 font-bold">SEQUENCE_ID</td><td className="py-3 px-4 text-slate-500">uint16_t</td><td className="py-3 px-4">Monotonic packet counter for drop detection</td></tr>
                <tr><td className="py-3 px-4 font-semibold text-emerald-700">0x04–0x05</td><td className="py-3 px-4 font-bold">RAW_MQ135_ADC</td><td className="py-3 px-4 text-slate-500">uint16_t</td><td className="py-3 px-4">16-sample averaged ADC from Nano A0 via UART0 (GPIO 3/1)</td></tr>
                <tr><td className="py-3 px-4 font-semibold text-emerald-700">0x06–0x07</td><td className="py-3 px-4 font-bold">RAW_MQ6_ADC</td><td className="py-3 px-4 text-slate-500">uint16_t</td><td className="py-3 px-4">16-sample averaged ADC from Nano A1 via UART0 (GPIO 3/1)</td></tr>
                <tr><td className="py-3 px-4 font-semibold text-emerald-700">0x08–0x09</td><td className="py-3 px-4 font-bold">ZE07_CO_PPM</td><td className="py-3 px-4 text-slate-500">uint16_t</td><td className="py-3 px-4">Direct UART2 (GPIO 16/17, 9600 baud) scaled by 10</td></tr>
                <tr><td className="py-3 px-4 font-semibold text-emerald-700">0x0A</td><td className="py-3 px-4 font-bold">TEMP_C</td><td className="py-3 px-4 text-slate-500">uint8_t</td><td className="py-3 px-4">Relayed from Nano DHT22 (D2) via UART0</td></tr>
                <tr><td className="py-3 px-4 font-semibold text-emerald-700">0x0B</td><td className="py-3 px-4 font-bold">HUMIDITY_PCT</td><td className="py-3 px-4 text-slate-500">uint8_t</td><td className="py-3 px-4">Relayed from Nano DHT22 (D2) via UART0</td></tr>
                <tr><td className="py-3 px-4 font-semibold text-emerald-700">0x0C</td><td className="py-3 px-4 font-bold">SENSOR_FLAGS</td><td className="py-3 px-4 text-slate-500">uint8_t</td><td className="py-3 px-4">Bitmask: CO_OK | MQ135_OK | MQ6_OK | DHT_OK | ALARM</td></tr>
                <tr><td className="py-3 px-4 font-semibold text-emerald-700">0x0D–0x0E</td><td className="py-3 px-4 font-bold">CRC16_CCITT</td><td className="py-3 px-4 text-slate-500">uint16_t</td><td className="py-3 px-4">CRC-16-CCITT (0x1021 / 0xFFFF) over bytes 0x02–0x0C</td></tr>
                <tr><td className="py-3 px-4 font-semibold text-emerald-700">0x0F</td><td className="py-3 px-4 font-bold">PACKET_TAIL</td><td className="py-3 px-4 text-slate-500">uint8_t</td><td className="py-3 px-4">Delimiter 0x0D (&apos;\r&apos;) for packet verification</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Reference Unit Cost Structure & BOM */}
      {activeTab === 'bom' && (
        <div className="space-y-6">
          {/* Complete Unit Economics Breakdown */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-mono text-slate-500">Actual Electronics BOM</div>
              <div className="text-2xl font-bold font-mono text-slate-950 tabular-nums mt-1">
                ₹{ECONOMICS_SUMMARY.electronicsBomInr.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">~${totalUsd.toFixed(2)} USD ref</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-mono text-slate-500">Enclosure, Mesh &amp; 1S4P Power</div>
              <div className="text-2xl font-bold font-mono text-slate-950 tabular-nums mt-1">
                ₹{ECONOMICS_SUMMARY.enclosureWiringPsuInr.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">PVC carbon-fibre case, mesh, 4×18650 + IP5310</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-mono text-slate-500">Actual Prototype Cost</div>
              <div className="text-2xl font-bold font-mono text-emerald-700 tabular-nums mt-1">
                ₹{ECONOMICS_SUMMARY.completePrototypeInr.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">Single-unit build (Nov 2026)</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-[11px] font-mono text-slate-500">Est. Batch / Target Retail</div>
              <div className="text-2xl font-bold font-mono text-slate-950 tabular-nums mt-1">
                ₹{ECONOMICS_SUMMARY.batchProductionTargetInr.toLocaleString('en-IN')} / ₹{ECONOMICS_SUMMARY.expectedRetailTargetInr.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{ECONOMICS_SUMMARY.priceDate}</div>
            </div>
          </div>

          {/* Transparent Batch & Retail Math Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-950">
                Batch Manufacturing Target Breakdown (₹{ECONOMICS_SUMMARY.batchProductionTargetInr.toLocaleString('en-IN')} / unit @ 100+)
              </div>
              {ECONOMICS_SUMMARY.batchBreakdown.map((b, i) => (
                <div key={i} className="flex justify-between text-slate-600">
                  <span className="font-sans">{b.item}</span>
                  <strong className="text-slate-950 tabular-nums">₹{b.costInr.toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-slate-950">
                Target Retail Price Model Breakdown (₹{ECONOMICS_SUMMARY.expectedRetailTargetInr.toLocaleString('en-IN')} MSRP)
              </div>
              {ECONOMICS_SUMMARY.retailBreakdown.map((r, i) => (
                <div key={i} className="flex justify-between text-slate-600">
                  <span className="font-sans">{r.item}</span>
                  <strong className="text-slate-950 tabular-nums">₹{r.costInr.toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px]">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Component</th>
                  <th className="py-3.5 px-4 font-semibold">Part Number</th>
                  <th className="py-3.5 px-4 font-semibold">INR (₹)</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-900">
                {BILL_OF_MATERIALS.map((b, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-950">{b.component}</td>
                    <td className="py-3 px-4 text-slate-600">{b.partNumber}</td>
                    <td className="py-3 px-4 font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                      ₹{b.estimatedCostInr.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-[11px] text-slate-600">{b.status}</td>
                    <td className="py-3 px-4 font-sans text-slate-600 text-xs">{b.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
