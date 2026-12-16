import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sliders, Volume2, Smartphone, RotateCcw } from 'lucide-react';
import {
  SHARED_THRESHOLDS,
  evaluateHysteresisTransition,
} from '../lib/safetyConfig';

export const SafetyStateEngine: React.FC = () => {
  const [selectedHazard, setSelectedHazard] = useState<'co' | 'voc' | 'lpg' | 'temp'>('co');
  const [currentVal, setCurrentVal] = useState<number>(20);
  const [latchedState, setLatchedState] = useState<'SAFE' | 'WARNING' | 'DANGER'>('SAFE');

  const hazardConfigs = {
    co: {
      name: 'Carbon Monoxide (CO)',
      sensor: 'ZE07-CO Electrochemical Cell (T90 <= 60s)',
      unit: 'ppm',
      warnEnter: SHARED_THRESHOLDS.co.warnEnter,
      warnClear: SHARED_THRESHOLDS.co.warnClear,
      dangerEnter: SHARED_THRESHOLDS.co.dangerEnter,
      dangerClear: SHARED_THRESHOLDS.co.dangerClear,
      maxScale: 120,
      hysteresis: '5 ppm reset deadband (Warn clears <= 30 ppm, Danger clears <= 65 ppm)',
      guidance: 'SAFE <= 35 · WARN > 35 (clears <= 30) · DANGER > 70 (clears <= 65)',
      clinical:
        '35 ppm corresponds to the NIOSH 8-hour Recommended Exposure Limit (REL TWA; NIOSH ceiling is 200 ppm). SafeBreath configures 35 ppm / 70 ppm as conservative residential pre-alarm and alarm firmware limits rather than claiming occupational limits as universal residential standards.',
    },
    voc: {
      name: 'Air Quality / Broadband VOC Indicator',
      sensor: 'MQ-135 Broad-Response Indicator (RL = 22 kΩ)',
      unit: 'ind.',
      warnEnter: SHARED_THRESHOLDS.voc.warnEnter,
      warnClear: SHARED_THRESHOLDS.voc.warnClear,
      dangerEnter: SHARED_THRESHOLDS.voc.dangerEnter,
      dangerClear: SHARED_THRESHOLDS.voc.dangerClear,
      maxScale: SHARED_THRESHOLDS.voc.maxScale,
      hysteresis: '20 unit reset deadband (Warn clears <= 180, Danger clears <= 380)',
      guidance: 'SAFE <= 200 · WARN > 200 (clears <= 180) · DANGER > 400 (clears <= 380)',
      clinical:
        'MQ-135 provides relative broadband detection across ammonia, benzene, alcohol, and smoke vapors referenced to clean air (requires named reference gas calibration for absolute single-gas ppm).',
    },
    lpg: {
      name: 'Liquefied Petroleum Gas (LPG)',
      sensor: 'MQ-6 Heated SnO2 Probe (300–10,000 ppm span)',
      unit: 'ppm',
      warnEnter: SHARED_THRESHOLDS.lpg.warnEnter,
      warnClear: SHARED_THRESHOLDS.lpg.warnClear,
      dangerEnter: SHARED_THRESHOLDS.lpg.dangerEnter,
      dangerClear: SHARED_THRESHOLDS.lpg.dangerClear,
      maxScale: SHARED_THRESHOLDS.lpg.maxScale,
      hysteresis: '50 ppm reset deadband (Warn clears <= 450, Danger clears <= 1450)',
      guidance: 'SAFE <= 500 · WARN > 500 (clears <= 450) · DANGER > 1500 (clears <= 1450)',
      clinical:
        'Configured well below Lower Explosive Limits (~18,000–21,000 ppm propane/butane in air) to warn occupants prior to combustible accumulation.',
    },
    temp: {
      name: 'Ambient Temperature Indicator',
      sensor: 'DHT22 Ambient Monitor (-40 to +80 °C ±0.5 °C)',
      unit: '°C',
      warnEnter: SHARED_THRESHOLDS.temp.warnEnter,
      warnClear: SHARED_THRESHOLDS.temp.warnClear,
      dangerEnter: SHARED_THRESHOLDS.temp.dangerEnter,
      dangerClear: SHARED_THRESHOLDS.temp.dangerClear,
      maxScale: SHARED_THRESHOLDS.temp.maxScale,
      hysteresis: '5 °C reset deadband (High Heat alert at >= 45 °C clears only < 40 °C)',
      guidance: 'NORMAL < 40 · ELEVATED 40–44 · HIGH HEAT >= 45 (clears < 40 °C)',
      clinical:
        'Monitors elevated ambient room temperature around the enclosure. Note: DHT22 (±0.5 °C accuracy) serves ambient monitoring and is not a certified standalone fire or thermal-runaway detector.',
    },
  };

  const current = hazardConfigs[selectedHazard];

  const handleSliderChange = (nextVal: number) => {
    setCurrentVal(nextVal);
    setLatchedState((prev) => evaluateHysteresisTransition(selectedHazard, nextVal, prev));
  };

  const handleHazardSelect = (hazard: 'co' | 'voc' | 'lpg' | 'temp', defaultVal: number) => {
    setSelectedHazard(hazard);
    setCurrentVal(defaultVal);
    setLatchedState(evaluateHysteresisTransition(hazard, defaultVal, 'SAFE'));
  };

  const getVisualForState = (state: 'SAFE' | 'WARNING' | 'DANGER') => {
    if (state === 'DANGER') {
      return {
        state: 'DANGER',
        text: 'text-rose-700',
        dot: '#e11d48',
        buzzer: 'Continuous 2.4 kHz Transistor-Switched Tone',
        cloud: 'High-Priority Telemetry Flagged',
      };
    }
    if (state === 'WARNING') {
      return {
        state: 'WARNING',
        text: 'text-amber-700',
        dot: '#d97706',
        buzzer: 'Intermittent Pre-Alarm Pulse (1 Hz)',
        cloud: 'Warning Telemetry Row Recorded',
      };
    }
    return {
      state: 'SAFE',
      text: 'text-emerald-700',
      dot: '#059669',
      buzzer: 'Silent (Standby)',
      cloud: 'Nominal Periodic Sync',
    };
  };

  const status = getVisualForState(latchedState);
  const isHoldingDeadband =
    (latchedState === 'DANGER' &&
      (selectedHazard === 'temp'
        ? currentVal < current.dangerEnter && currentVal >= current.dangerClear
        : currentVal <= current.dangerEnter && currentVal > current.dangerClear)) ||
    (latchedState === 'WARNING' &&
      (selectedHazard === 'temp'
        ? currentVal < current.warnEnter && currentVal >= current.warnClear
        : currentVal <= current.warnEnter && currentVal > current.warnClear));

  // Schmitt-Trigger Transfer Curve SVG Coordinates
  const w = 440;
  const h = 152;
  const padL = 56;
  const padR = 18;
  const padT = 18;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const xPos = (v: number) => padL + (Math.min(current.maxScale, Math.max(0, v)) / current.maxScale) * plotW;
  const ySafe = padT + plotH * 0.88;
  const yWarn = padT + plotH * 0.48;
  const yDanger = padT + plotH * 0.1;

  const xWarnClear = xPos(current.warnClear);
  const xWarnEnter = xPos(current.warnEnter);
  const xDangerClear = xPos(current.dangerClear);
  const xDangerEnter = xPos(current.dangerEnter);
  const xCurrent = xPos(currentVal);
  const yCurrent = latchedState === 'DANGER' ? yDanger : latchedState === 'WARNING' ? yWarn : ySafe;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <span className="text-xs font-sans text-emerald-700 font-semibold block">
            Stateful Schmitt-Trigger Hysteresis Simulator
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight mt-0.5">
            Threshold Entry &amp; Deadband Clear Transitions
          </h3>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start sm:self-auto overflow-x-auto max-w-full">
          {(
            [
              { id: 'co' as const, label: 'CO', def: 20 },
              { id: 'voc' as const, label: 'MQ-135 Ind.', def: 160 },
              { id: 'lpg' as const, label: 'LPG', def: 350 },
              { id: 'temp' as const, label: 'Ambient Temp', def: 26 },
            ]
          ).map((tab) => {
            const isTabActive = selectedHazard === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleHazardSelect(tab.id, tab.def)}
                className={`relative px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isTabActive ? 'text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isTabActive && (
                  <motion.span
                    layoutId="hysteresis-hazard-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-white rounded-md shadow-xs"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-1">
            <span className="text-xs font-mono text-slate-500">{current.sensor}</span>
            <div className="text-lg font-bold text-slate-950">{current.name}</div>
            <p className="text-xs text-slate-500 font-mono">{current.guidance}</p>
          </div>

          {/* Transfer Characteristic Curve SVG */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
              <span className="font-semibold text-slate-900">Hysteresis Transfer Characteristic</span>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-slate-900 inline-block" /> Rising
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 border-t border-dashed border-emerald-700 inline-block" /> Falling Clear
                </span>
              </div>
            </div>

            <svg
              viewBox={`0 0 ${w} ${h}`}
              className="w-full h-auto overflow-visible select-none"
              role="img"
              aria-label="Schmitt-trigger hysteresis transfer curve"
            >
              {/* Deadband Recovery Zones */}
              <rect
                x={xWarnClear}
                y={yWarn}
                width={Math.max(2, xWarnEnter - xWarnClear)}
                height={ySafe - yWarn}
                fill="#f59e0b"
                fillOpacity="0.1"
              />
              <rect
                x={xDangerClear}
                y={yDanger}
                width={Math.max(2, xDangerEnter - xDangerClear)}
                height={yWarn - yDanger}
                fill="#e11d48"
                fillOpacity="0.1"
              />

              {/* Horizontal State Rails */}
              {[
                { y: ySafe, label: 'SAFE', color: '#059669' },
                { y: yWarn, label: 'WARN', color: '#d97706' },
                { y: yDanger, label: 'DANGER', color: '#e11d48' },
              ].map((rail) => (
                <g key={rail.label}>
                  <line
                    x1={padL}
                    y1={rail.y}
                    x2={w - padR}
                    y2={rail.y}
                    stroke="#e2e8f0"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={rail.y + 3}
                    textAnchor="end"
                    fill={rail.color}
                    fontSize="8.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {rail.label}
                  </text>
                </g>
              ))}

              {/* Rising Edge Path (Solid Slate-900) */}
              <polyline
                fill="none"
                stroke="#0f172a"
                strokeWidth="2"
                points={`${xPos(0)},${ySafe} ${xWarnEnter},${ySafe} ${xWarnEnter},${yWarn} ${xDangerEnter},${yWarn} ${xDangerEnter},${yDanger} ${xPos(current.maxScale)},${yDanger}`}
              />

              {/* Falling Edge Clear Path (Dashed Emerald) */}
              <polyline
                fill="none"
                stroke="#059669"
                strokeWidth="1.75"
                strokeDasharray="4 3"
                points={`${xPos(current.maxScale)},${yDanger} ${xDangerClear},${yDanger} ${xDangerClear},${yWarn} ${xWarnClear},${yWarn} ${xWarnClear},${ySafe} ${xPos(0)},${ySafe}`}
              />

              {/* X-Axis Labels */}
              <text x={xPos(0)} y={h - 6} textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                0
              </text>
              <text x={xWarnEnter} y={h - 6} textAnchor="middle" fill="#b45309" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                {current.warnEnter}
              </text>
              <text x={xDangerEnter} y={h - 6} textAnchor="middle" fill="#be123c" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                {current.dangerEnter}
              </text>
              <text x={xPos(current.maxScale)} y={h - 6} textAnchor="end" fill="#64748b" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                {current.maxScale} {current.unit}
              </text>

              {/* Vertical Marker Line for Active Slider Position */}
              <motion.line
                animate={{ x1: xCurrent, x2: xCurrent }}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                y1={padT - 4}
                y2={h - padB + 4}
                stroke={status.dot}
                strokeWidth="1.2"
                strokeDasharray="2 2"
              />
              {latchedState !== 'SAFE' && (
                <motion.circle
                  animate={{ cx: xCurrent, cy: yCurrent }}
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  r="10"
                  fill={status.dot}
                  fillOpacity="0.16"
                />
              )}
              <motion.circle
                animate={{ cx: xCurrent, cy: yCurrent }}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                r="5"
                fill={status.dot}
                stroke="#ffffff"
                strokeWidth="2"
              />
            </svg>
          </div>

          <div className="space-y-3 p-5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-600 font-medium">Simulated Input Level</span>
              <span className="text-xl font-bold font-mono text-slate-950 tabular-nums">
                {currentVal} {current.unit}
              </span>
            </div>

            <input
              type="range"
              min="0"
              max={current.maxScale}
              step={selectedHazard === 'temp' ? 1 : 5}
              value={currentVal}
              onChange={(e) => handleSliderChange(Number(e.target.value))}
              aria-label={`Simulated ${current.name} reading`}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />

            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>0 {current.unit}</span>
              <span>Warn: {current.warnEnter}</span>
              <span>Danger: {current.dangerEnter}</span>
              <span>{current.maxScale} {current.unit}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => {
                  const spikeVal = Math.min(current.maxScale, current.dangerEnter + (selectedHazard === 'temp' ? 3 : selectedHazard === 'lpg' ? 200 : 15));
                  setCurrentVal(spikeVal);
                  setLatchedState('DANGER');
                }}
                className="px-2.5 py-1 rounded-md bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold cursor-pointer transition-colors"
              >
                Spike to Danger
              </button>
              <button
                type="button"
                onClick={() => {
                  const holdVal = Math.round((current.dangerEnter + current.dangerClear) / 2);
                  setCurrentVal(holdVal);
                  setLatchedState('DANGER');
                }}
                className="px-2.5 py-1 rounded-md bg-white border border-amber-200 text-amber-800 hover:bg-amber-50 font-semibold cursor-pointer transition-colors"
              >
                Test Deadband Hold
              </button>
              <button
                type="button"
                onClick={() =>
                  handleHazardSelect(
                    selectedHazard,
                    selectedHazard === 'co' ? 15 : selectedHazard === 'temp' ? 24 : selectedHazard === 'lpg' ? 250 : 80
                  )
                }
                className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold cursor-pointer transition-colors"
              >
                Reset Safe
              </button>
            </div>

            {isHoldingDeadband && (
              <div className="text-[11px] font-mono text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Deadband Hold Active: Holding {latchedState} until reading drops{' '}
                {selectedHazard === 'temp'
                  ? `below ${latchedState === 'DANGER' ? current.dangerClear : current.warnClear} °C`
                  : `to <= ${latchedState === 'DANGER' ? current.dangerClear : current.warnClear} ${current.unit}`}
                .
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-sans font-medium text-slate-500">Latched State</span>
              <span className={`text-xs font-mono font-bold ${status.text}`}>
                {status.state === 'SAFE' ? '● ' : status.state === 'WARNING' ? '▲ ' : '✖ '}
                {status.state}
              </span>
            </div>

            <div>
              <div className={`text-4xl font-extrabold font-mono tracking-tight ${status.text}`}>
                {status.state}
              </div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {status.state === 'SAFE' && 'Readings remain within configured indoor firmware bounds.'}
                {status.state === 'WARNING' && 'Warning band entered (or latched in hysteresis deadband until clear limit).'}
                {status.state === 'DANGER' && 'Critical limit breached (or latched above clear limit to prevent alarm chatter).'}
              </p>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-slate-200 text-xs font-mono">
              <div className="flex items-start justify-between gap-2 py-1">
                <span className="text-slate-500 flex items-center gap-1.5 shrink-0">
                  <Volume2 className="w-3.5 h-3.5 text-slate-600" />
                  Driver Output
                  {latchedState !== 'SAFE' && (
                    <span className="inline-flex items-end gap-0.5 h-3 ml-1" aria-hidden="true">
                      <span
                        className={`w-0.5 h-2 rounded-full sb-acoustic-bar ${
                          latchedState === 'DANGER' ? 'bg-rose-600' : 'bg-amber-600'
                        }`}
                      />
                      <span
                        className={`w-0.5 h-3 rounded-full sb-acoustic-bar ${
                          latchedState === 'DANGER' ? 'bg-rose-600' : 'bg-amber-600'
                        }`}
                        style={{ animationDelay: '0.16s' }}
                      />
                      <span
                        className={`w-0.5 h-2.5 rounded-full sb-acoustic-bar ${
                          latchedState === 'DANGER' ? 'bg-rose-600' : 'bg-amber-600'
                        }`}
                        style={{ animationDelay: '0.32s' }}
                      />
                    </span>
                  )}
                </span>
                <span className="text-right font-semibold text-slate-900">{status.buzzer}</span>
              </div>

              <div className="flex items-start justify-between gap-2 py-1 border-t border-slate-200/70 pt-2.5">
                <span className="text-slate-500 flex items-center gap-1.5 shrink-0">
                  <Smartphone className="w-3.5 h-3.5 text-slate-600" />
                  Cloud Event
                </span>
                <span className="text-right font-semibold text-slate-900">{status.cloud}</span>
              </div>

              {latchedState !== 'SAFE' && (
                <button
                  type="button"
                  onClick={() => handleHazardSelect(selectedHazard, selectedHazard === 'co' ? 15 : selectedHazard === 'temp' ? 24 : 50)}
                  className="w-full mt-2 py-2.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-800 font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Clean Baseline</span>
                </button>
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <Sliders className="w-3.5 h-3.5 text-emerald-700" />
              <span>{current.hysteresis}</span>
            </div>
            <p className="text-slate-600 leading-relaxed">{current.clinical}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
