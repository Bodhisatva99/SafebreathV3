import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  HardDrive,
  Wifi,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Copy,
  Trash2,
  Fingerprint,
} from 'lucide-react';
import { SimulatorSafetyState } from '../types';
import { SafeBreathShieldSymbol } from './SafeBreathLogo';
import { copyToClipboard } from '../lib/downloadHelper';
import {
  SHARED_THRESHOLDS,
  evaluateHysteresisTransition,
  computeCrc16Ccitt,
} from '../lib/safetyConfig';

function computeSimulatedFrameCrc(
  seq: number,
  co: number,
  voc: number,
  lpg: number,
  temp: number,
  alarmFlag: boolean,
  faultFlag: boolean,
  staleFlag: boolean
): string {
  const coScaled = Math.round(co * 10);
  const vocScaled = Math.round(voc);
  const lpgScaled = Math.round(lpg);
  const flagsByte = (alarmFlag ? 0x01 : 0) | (faultFlag ? 0x02 : 0) | (staleFlag ? 0x04 : 0);
  const payload = [
    0xaa,
    0x55,
    (seq >> 8) & 0xff,
    seq & 0xff,
    (coScaled >> 8) & 0xff,
    coScaled & 0xff,
    (vocScaled >> 8) & 0xff,
    vocScaled & 0xff,
    (lpgScaled >> 8) & 0xff,
    lpgScaled & 0xff,
    Math.round(temp) & 0xff,
    flagsByte & 0xff,
  ];
  const crc = computeCrc16Ccitt(payload);
  return `0x${crc.toString(16).toUpperCase().padStart(4, '0')}`;
}

export const PrecisionHardwareSimulator: React.FC = () => {
  const [coPpm, setCoPpm] = useState<number>(12);
  const [vocPpm, setVocPpm] = useState<number>(85);
  const [lpgPpm, setLpgPpm] = useState<number>(110);
  const [tempC, setTempC] = useState<number>(23);
  const [humidity, setHumidity] = useState<number>(50);

  const [coState, setCoState] = useState<'SAFE' | 'WARNING' | 'DANGER'>('SAFE');
  const [vocState, setVocState] = useState<'SAFE' | 'WARNING' | 'DANGER'>('SAFE');
  const [lpgState, setLpgState] = useState<'SAFE' | 'WARNING' | 'DANGER'>('SAFE');
  const [tempState, setTempState] = useState<'SAFE' | 'WARNING' | 'DANGER'>('SAFE');

  const [sensorFault, setSensorFault] = useState<boolean>(false);
  const [staleTimeout, setStaleTimeout] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [sequenceId, setSequenceId] = useState<number>(100);
  const [ipsPage, setIpsPage] = useState<0 | 1 | 2>(0);
  const [sirenMuted, setSirenMuted] = useState<boolean>(false);
  const [lastTouchKey, setLastTouchKey] = useState<string>('Ready (5x TTP223 Idle)');
  const [copiedPayload, setCopiedPayload] = useState<boolean>(false);
  const [csvLogs, setCsvLogs] = useState<string[]>([
    'timestamp,seq,co_ppm,voc_ind,lpg_ppm,temp_c,rh_pct,sim_state,crc16_ccitt',
  ]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  const updateCo = (val: number) => {
    setCoPpm(val);
    setCoState((prev) => evaluateHysteresisTransition('co', val, prev));
  };
  const updateVoc = (val: number) => {
    setVocPpm(val);
    setVocState((prev) => evaluateHysteresisTransition('voc', val, prev));
  };
  const updateLpg = (val: number) => {
    setLpgPpm(val);
    setLpgState((prev) => evaluateHysteresisTransition('lpg', val, prev));
  };
  const updateTemp = (val: number) => {
    setTempC(val);
    setTempState((prev) => evaluateHysteresisTransition('temp', val, prev));
  };

  let overallState: SimulatorSafetyState = 'SAFE';
  let hazardReason = 'Simulated inputs within nominal thresholds';

  if (staleTimeout) {
    overallState = 'STALE';
    hazardReason = 'SIMULATED STALE TIMEOUT: No UART packet received in >3500 ms';
  } else if (sensorFault) {
    overallState = 'SENSOR FAULT';
    hazardReason = 'SIMULATED SENSOR FAULT: MQ-6 analog input open circuit';
  } else if (
    coState === 'DANGER' ||
    vocState === 'DANGER' ||
    lpgState === 'DANGER' ||
    tempState === 'DANGER'
  ) {
    overallState = 'DANGER';
    if (coState === 'DANGER') hazardReason = `SIMULATED DANGER: CO ${coPpm} ppm > ${SHARED_THRESHOLDS.co.dangerEnter} ppm limit.`;
    else if (lpgState === 'DANGER') hazardReason = `SIMULATED DANGER: LPG ${lpgPpm} ppm > ${SHARED_THRESHOLDS.lpg.dangerEnter} ppm limit.`;
    else if (vocState === 'DANGER') hazardReason = `SIMULATED DANGER: MQ-135 indicator ${vocPpm} > ${SHARED_THRESHOLDS.voc.dangerEnter}.`;
    else hazardReason = `SIMULATED DANGER: High ambient temp ${tempC} °C (>= ${SHARED_THRESHOLDS.temp.dangerEnter} °C).`;
  } else if (
    coState === 'WARNING' ||
    vocState === 'WARNING' ||
    lpgState === 'WARNING' ||
    tempState === 'WARNING'
  ) {
    overallState = 'WARNING';
    if (coState === 'WARNING') hazardReason = `SIMULATED WARNING: Elevated CO (${coPpm} ppm)`;
    else if (lpgState === 'WARNING') hazardReason = `SIMULATED WARNING: Elevated LPG (${lpgPpm} ppm)`;
    else if (vocState === 'WARNING') hazardReason = `SIMULATED WARNING: Elevated MQ-135 indicator (${vocPpm})`;
    else hazardReason = `SIMULATED WARNING: Elevated ambient temp (${tempC} °C)`;
  }

  const isAlarmActive = overallState === 'DANGER';
  const isFaultActive = overallState === 'SENSOR FAULT';
  const isWarnOrStaleActive = overallState === 'WARNING' || overallState === 'STALE';

  const currentCrcHex = computeSimulatedFrameCrc(
    sequenceId,
    coPpm,
    vocPpm,
    lpgPpm,
    tempC,
    isAlarmActive,
    sensorFault,
    staleTimeout
  );

  useEffect(() => {
    if (!soundEnabled || sirenMuted) {
      if (oscRef.current) {
        try {
          oscRef.current.stop();
          oscRef.current.disconnect();
        } catch {
          // ignore
        }
        oscRef.current = null;
      }
      return;
    }

    if (isAlarmActive) {
      if (!audioCtxRef.current) {
        const AudioContextClass =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      if (!oscRef.current) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(2400, ctx.currentTime);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        oscRef.current = osc;
      }
    } else if (oscRef.current) {
      try {
        oscRef.current.stop();
        oscRef.current.disconnect();
      } catch {
        // ignore
      }
      oscRef.current = null;
    }

    return () => {
      if (oscRef.current) {
        try {
          oscRef.current.stop();
          oscRef.current.disconnect();
        } catch {
          // ignore
        }
        oscRef.current = null;
      }
    };
  }, [soundEnabled, sirenMuted, isAlarmActive]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      setSequenceId((prev) => {
        const next = prev + 1;
        const jCo = Math.max(0, +(coPpm + (Math.random() * 0.4 - 0.2)).toFixed(1));
        const jVoc = Math.max(0, +(vocPpm + (Math.random() * 1.2 - 0.6)).toFixed(1));
        const jLpg = Math.max(0, +(lpgPpm + (Math.random() * 2 - 1)).toFixed(0));
        const ts = Math.floor(Date.now() / 1000);
        const crc = computeSimulatedFrameCrc(
          next,
          jCo,
          jVoc,
          jLpg,
          tempC,
          isAlarmActive,
          sensorFault,
          staleTimeout
        );
        const newRow = `${ts},${next},${jCo},${jVoc},${jLpg},${tempC},${humidity},${overallState},${crc}`;

        setCsvLogs((l) => [l[0], ...l.slice(1, 12), newRow]);
        return next;
      });
    }, 2000);

    return () => clearInterval(timer);
  }, [isPlaying, coPpm, vocPpm, lpgPpm, tempC, humidity, overallState, isAlarmActive, sensorFault, staleTimeout]);

  const applyPreset = (preset: string) => {
    setSensorFault(false);
    setStaleTimeout(false);
    setSirenMuted(false);
    switch (preset) {
      case 'nominal':
        updateCo(12);
        updateVoc(85);
        updateLpg(110);
        updateTemp(23);
        setHumidity(48);
        break;
      case 'lpg':
        updateCo(15);
        updateVoc(130);
        updateLpg(1820);
        updateTemp(24);
        setHumidity(52);
        break;
      case 'co':
        updateCo(86);
        updateVoc(160);
        updateLpg(125);
        updateTemp(25);
        setHumidity(46);
        break;
      case 'voc':
        updateCo(18);
        updateVoc(510);
        updateLpg(220);
        updateTemp(24);
        setHumidity(54);
        break;
      case 'thermal':
        updateCo(28);
        updateVoc(180);
        updateLpg(260);
        updateTemp(48);
        setHumidity(38);
        break;
      case 'fault':
        setSensorFault(true);
        break;
      default:
        break;
    }
  };

  const handleTouchKey = (key: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'SELECT') => {
    if (key === 'UP') {
      setIpsPage((prev) => ((prev + 2) % 3) as 0 | 1 | 2);
      setLastTouchKey('UP (GPIO 25)');
    } else if (key === 'DOWN') {
      setIpsPage((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
      setLastTouchKey('DOWN (GPIO 26)');
    } else if (key === 'LEFT') {
      setIpsPage((prev) => ((prev + 2) % 3) as 0 | 1 | 2);
      setLastTouchKey('LEFT (GPIO 27)');
    } else if (key === 'RIGHT') {
      setIpsPage((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
      setLastTouchKey('RIGHT (GPIO 32)');
    } else if (key === 'SELECT') {
      if (isAlarmActive) {
        setSirenMuted((prev) => !prev);
        setLastTouchKey('SELECT (GPIO 33 · ACK)');
      } else {
        setIpsPage((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
        setLastTouchKey('SELECT (GPIO 33)');
      }
    }
  };

  const ipsPageLabels = ['PG 1/3 · LIVE GAS', 'PG 2/3 · DHT22 ENV', 'PG 3/3 · f3.0rev4.0'] as const;

  return (
    <div className="bg-slate-50 text-slate-950 rounded-xl border border-slate-200 p-5 sm:p-7 space-y-6">
      {/* Control Header with Explicit Simulation Mode Clarity */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="font-bold text-amber-700">
              ▲ Simulation Mode
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-600">
              Browser-Side Logic Model · Does Not Dispatch Cloud Alerts
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight mt-1.5">
            SafeBreath Interactive Safety Logic Simulator
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-950 hover:bg-slate-100 flex items-center gap-2 transition-colors whitespace-nowrap min-h-[40px] cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current text-emerald-700" />}
            <span>{isPlaying ? 'Pause Simulation' : 'Resume Simulation'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 border transition-colors whitespace-nowrap min-h-[40px] cursor-pointer ${
              soundEnabled
                ? 'bg-amber-50 text-amber-900 border-amber-300'
                : 'bg-white text-slate-950 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-amber-600" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span>{soundEnabled ? 'Simulated Tone: ON' : 'Simulated Tone: MUTED'}</span>
          </button>

          <button
            type="button"
            onClick={() => applyPreset('nominal')}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-950 text-white hover:bg-slate-800 flex items-center gap-1.5 transition-colors whitespace-nowrap min-h-[40px] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Baseline</span>
          </button>
        </div>
      </div>

      {/* Scenario Presets */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-mono text-slate-500 shrink-0 mr-1">
          Test Scenarios:
        </span>
        <button
          type="button"
          onClick={() => applyPreset('nominal')}
          className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 text-slate-950 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Nominal Baseline
        </button>
        <button
          type="button"
          onClick={() => applyPreset('lpg')}
          className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          LPG Leak (1,820 ppm)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('co')}
          className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          CO Surge (86 ppm)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('voc')}
          className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-amber-200 text-amber-700 hover:bg-amber-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          MQ-135 Spike (510 ind.)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('thermal')}
          className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          High Ambient Temp (48 °C)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('fault')}
          className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Inject Pin Fault
        </button>
      </div>

      {/* Main Console Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Input Sliders */}
        <div className="md:col-span-1 lg:col-span-4 bg-white rounded-xl border border-slate-200 p-5 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 text-xs font-mono text-slate-500">
            <span className="font-semibold text-slate-950">Simulated Sensor Inputs</span>
            <span>2 Hz Logic Tick</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-950 font-semibold">ZE07-CO</span>
              <span className={`font-bold tabular-nums ${coState === 'DANGER' ? 'text-rose-700' : coState === 'WARNING' ? 'text-amber-700' : 'text-emerald-700'}`}>
                {coPpm} ppm
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="120"
              value={coPpm}
              onChange={(e) => updateCo(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>0</span>
              <span>Warn: 35</span>
              <span>Danger: 70</span>
              <span>120 ppm</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-950 font-semibold">MQ-135 (VOC Ind.)</span>
              <span className={`font-bold tabular-nums ${vocState === 'DANGER' ? 'text-rose-700' : vocState === 'WARNING' ? 'text-amber-700' : 'text-emerald-700'}`}>
                {vocPpm} ind.
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="600"
              step="5"
              value={vocPpm}
              onChange={(e) => updateVoc(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>10</span>
              <span>Warn: 200</span>
              <span>Danger: 400</span>
              <span>600</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-950 font-semibold">MQ-6 (LPG)</span>
              <span className={`font-bold tabular-nums ${lpgState === 'DANGER' ? 'text-rose-700' : lpgState === 'WARNING' ? 'text-amber-700' : 'text-emerald-700'}`}>
                {lpgPpm} ppm
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="2500"
              step="25"
              value={lpgPpm}
              onChange={(e) => updateLpg(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>50</span>
              <span>Warn: 500</span>
              <span>Danger: 1500</span>
              <span>2500 ppm</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-200">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-600">Ambient Temp</span>
                <span className="font-bold text-slate-950 tabular-nums">{tempC} °C</span>
              </div>
              <input
                type="range"
                min="10"
                max="60"
                value={tempC}
                onChange={(e) => updateTemp(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-600">Humidity</span>
                <span className="font-bold text-slate-950 tabular-nums">{humidity} %</span>
              </div>
              <input
                type="range"
                min="20"
                max="95"
                value={humidity}
                onChange={(e) => setHumidity(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2">
            <span className="text-[11px] font-mono text-slate-500 block">Fault Injection Scenarios</span>

            <label className="flex items-center justify-between text-xs text-slate-950 p-2.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
              <span>Simulate MQ-6 Open Circuit</span>
              <input
                type="checkbox"
                checked={sensorFault}
                onChange={(e) => setSensorFault(e.target.checked)}
                className="rounded text-emerald-700"
              />
            </label>

            <label className="flex items-center justify-between text-xs text-slate-950 p-2.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
              <span>Simulate Stale UART (&gt;3500 ms)</span>
              <input
                type="checkbox"
                checked={staleTimeout}
                onChange={(e) => setStaleTimeout(e.target.checked)}
                className="rounded text-emerald-700"
              />
            </label>
          </div>
        </div>

        {/* Center: Simulated 1.3" ST7789 IPS Preview, 5x TTP223 Touch Keys & Simulated Buzzer Decision */}
        <div className="md:col-span-1 lg:col-span-5 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500 pb-2 border-b border-slate-200">
              <span className="flex items-center gap-2 text-slate-950 font-semibold">
                <SafeBreathShieldSymbol size={16} />
                1.3&quot; ST7789 IPS Preview (240&times;240 SPI)
              </span>
              <span className="text-[11px] font-mono text-slate-700 font-semibold">{ipsPageLabels[ipsPage]}</span>
            </div>

            {/* Simulated ST7789 RGB565 IPS Canvas */}
            <div className="bg-[#090d14] rounded-xl p-4 font-mono text-xs text-slate-100 min-h-[205px] flex flex-col justify-between border border-slate-800 shadow-inner">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5 text-[11px]">
                <span className="font-bold tracking-wider text-emerald-400">SAFEBREATH f3.0rev4.0</span>
                <div className="flex items-center gap-1.5">
                  {sirenMuted && (
                    <span className="text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.2 rounded">
                      ACK/MUTED
                    </span>
                  )}
                  <span className="text-[10px] text-slate-300">ST7789 SIM</span>
                </div>
              </div>

              <div className="py-2 min-h-[104px] flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  {sensorFault ? (
                    <motion.div
                      key="ips-fault"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="text-center py-3 text-rose-300 font-bold space-y-1 bg-rose-950/50 rounded-lg border border-rose-500/40"
                    >
                      <div className="text-sm text-rose-400">*** SENSOR FAULT ***</div>
                      <div className="text-[11px]">MQ-6 ADC=0 (OPEN CIRCUIT)</div>
                      <div className="text-[10px] text-amber-300">VERIFY WIRING INTEGRITY</div>
                    </motion.div>
                  ) : staleTimeout ? (
                    <motion.div
                      key="ips-stale"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="text-center py-3 text-amber-300 font-bold space-y-1 bg-amber-950/40 rounded-lg border border-amber-500/40"
                    >
                      <div className="text-sm text-amber-400">*** COMM TIMEOUT ***</div>
                      <div className="text-[11px]">DATA AGE &gt; 3500 MS</div>
                      <div className="text-[10px] text-slate-300">WAITING NANO UART0...</div>
                    </motion.div>
                  ) : ipsPage === 0 ? (
                    <motion.div
                      key="ips-page-0"
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.16 }}
                      className="grid grid-cols-3 gap-2 text-center"
                    >
                      <div
                        className={`p-2 rounded-lg border space-y-1 ${
                          coState === 'DANGER'
                            ? 'bg-rose-600 text-white border-rose-400 font-bold'
                            : coState === 'WARNING'
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                            : 'bg-slate-900 border-slate-700'
                        }`}
                      >
                        <div className={`text-[10px] ${coState === 'DANGER' ? 'text-rose-100' : 'text-slate-400'}`}>CO ppm</div>
                        <div className="text-base font-bold tabular-nums">{coPpm}</div>
                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${coState === 'DANGER' ? 'bg-white' : coState === 'WARNING' ? 'bg-amber-400' : 'bg-emerald-400'}`}
                            style={{ width: `${Math.min(100, (coPpm / 120) * 100)}%` }}
                          />
                        </div>
                      </div>

                      <div
                        className={`p-2 rounded-lg border space-y-1 ${
                          vocState === 'DANGER'
                            ? 'bg-rose-600 text-white border-rose-400 font-bold'
                            : vocState === 'WARNING'
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                            : 'bg-slate-900 border-emerald-500/30'
                        }`}
                      >
                        <div className={`text-[10px] ${vocState === 'DANGER' ? 'text-rose-100' : 'text-emerald-400'}`}>VOC ind</div>
                        <div className="text-base font-bold tabular-nums">{vocPpm}</div>
                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${vocState === 'DANGER' ? 'bg-white' : vocState === 'WARNING' ? 'bg-amber-400' : 'bg-emerald-400'}`}
                            style={{ width: `${Math.min(100, (vocPpm / 600) * 100)}%` }}
                          />
                        </div>
                      </div>

                      <div
                        className={`p-2 rounded-lg border space-y-1 ${
                          lpgState === 'DANGER'
                            ? 'bg-rose-600 text-white border-rose-400 font-bold'
                            : lpgState === 'WARNING'
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                            : 'bg-slate-900 border-slate-700'
                        }`}
                      >
                        <div className={`text-[10px] ${lpgState === 'DANGER' ? 'text-rose-100' : 'text-slate-400'}`}>LPG ppm</div>
                        <div className="text-base font-bold tabular-nums">{lpgPpm}</div>
                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${lpgState === 'DANGER' ? 'bg-white' : lpgState === 'WARNING' ? 'bg-amber-400' : 'bg-sky-400'}`}
                            style={{ width: `${Math.min(100, (lpgPpm / 2500) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ) : ipsPage === 1 ? (
                    <motion.div
                      key="ips-page-1"
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.16 }}
                      className="grid grid-cols-2 gap-2.5 text-center"
                    >
                      <div
                        className={`p-2.5 rounded-lg border space-y-1 ${
                          tempState === 'DANGER'
                            ? 'bg-rose-600 text-white border-rose-400'
                            : 'bg-slate-900 border-slate-700'
                        }`}
                      >
                        <div className="text-[10px] text-slate-300">DHT22 TEMP (&plusmn;0.5&deg;C)</div>
                        <div className="text-lg font-bold tabular-nums">{tempC}.0 &deg;C</div>
                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${tempState === 'DANGER' ? 'bg-white' : tempC >= 40 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                            style={{ width: `${Math.min(100, (tempC / 60) * 100)}%` }}
                          />
                        </div>
                        <div className="text-[10px] text-slate-400">Latch &ge; 45&deg;C</div>
                      </div>
                      <div className="p-2.5 rounded-lg border bg-slate-900 border-slate-700 space-y-1">
                        <div className="text-[10px] text-slate-300">DHT22 RH (&plusmn;2%)</div>
                        <div className="text-lg font-bold tabular-nums">{humidity}.0 %</div>
                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-sky-400 transition-all duration-200"
                            style={{ width: `${Math.min(100, humidity)}%` }}
                          />
                        </div>
                        <div className="text-[10px] text-slate-400">Nano D2 Single-Wire</div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="ips-page-2"
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.16 }}
                      className="rounded-lg bg-slate-900 border border-white/10 p-2.5 space-y-1 text-[10px]"
                    >
                      <div className="flex justify-between">
                        <span className="text-slate-400">ST7789 SPI:</span>
                        <span className="text-slate-200">SCK18 MOSI19 DC14 RST21</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">5x TTP223:</span>
                        <span className="text-emerald-300">25, 26, 27, 32, 33 (Act-HIGH)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">UART0 / 1 / 2:</span>
                        <span className="text-slate-200">1/3 · 22/23 · 16/17</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[10px]">
                <span className="tabular-nums text-slate-300">DHT22 T:{tempC}&deg;C H:{humidity}%</span>
                <div className="flex items-center gap-1.5" role="group" aria-label="ST7789 screen pages">
                  {([0, 1, 2] as const).map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setIpsPage(pg)}
                      aria-label={`Select ST7789 page ${pg + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        ipsPage === pg ? 'w-3.5 bg-emerald-400' : 'w-1.5 bg-slate-600 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
                <span
                  className={`font-bold ${
                    overallState === 'DANGER' || overallState === 'SENSOR FAULT'
                      ? 'text-rose-400'
                      : overallState === 'WARNING' || overallState === 'STALE'
                      ? 'text-amber-300'
                      : 'text-emerald-400'
                  }`}
                >
                  {overallState === 'DANGER' || overallState === 'SENSOR FAULT'
                    ? '✖ '
                    : overallState === 'WARNING' || overallState === 'STALE'
                    ? '▲ '
                    : '● '}
                  {overallState}
                </span>
              </div>
            </div>

            {/* Interactive 5x TTP223 Capacitive Touch Keypad (f3.0rev4.0 Active-HIGH w/ Internal Pulldowns) */}
            <div className="pt-1 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span className="flex items-center gap-1.5 font-semibold text-slate-950">
                  <Fingerprint className="w-3.5 h-3.5 text-emerald-700" />
                  5x TTP223 Buttons
                </span>
                <span className="text-[10px] text-emerald-700 truncate max-w-[175px]">{lastTouchKey}</span>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleTouchKey('UP')}
                  className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-950 transition-colors cursor-pointer"
                  title="TTP223 UP -> GPIO 25"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-mono font-bold mt-0.5">UP</span>
                  <span className="text-[10px] font-mono text-slate-500">G25</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleTouchKey('DOWN')}
                  className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-950 transition-colors cursor-pointer"
                  title="TTP223 DOWN -> GPIO 26"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-mono font-bold mt-0.5">DOWN</span>
                  <span className="text-[10px] font-mono text-slate-500">G26</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleTouchKey('LEFT')}
                  className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-950 transition-colors cursor-pointer"
                  title="TTP223 LEFT -> GPIO 27"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-mono font-bold mt-0.5">LEFT</span>
                  <span className="text-[10px] font-mono text-slate-500">G27</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleTouchKey('RIGHT')}
                  className="flex flex-col items-center justify-center py-2 px-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-950 transition-colors cursor-pointer"
                  title="TTP223 RIGHT -> GPIO 32"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-mono font-bold mt-0.5">RIGHT</span>
                  <span className="text-[10px] font-mono text-slate-500">G32</span>
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleTouchKey('SELECT')}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg border transition-colors cursor-pointer ${
                    sirenMuted && isAlarmActive
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-950'
                  }`}
                  title="TTP223 SELECT -> GPIO 33"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-[10px] font-mono font-bold mt-0.5">SELECT</span>
                  <span className="text-[10px] font-mono text-slate-500">G33</span>
                </motion.button>
              </div>
            </div>
          </div>

          <div
            className={`rounded-xl border p-5 space-y-2.5 transition-colors ${
              isAlarmActive || isFaultActive
                ? 'bg-rose-50 border-rose-300 text-rose-950'
                : isWarnOrStaleActive
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-white border-slate-200 text-slate-950'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 ${
                    isAlarmActive || isFaultActive
                      ? 'bg-rose-600 text-white border-rose-700'
                      : isWarnOrStaleActive
                      ? 'bg-amber-500 text-white border-amber-600'
                      : 'bg-slate-50 text-slate-950 border-slate-200'
                  }`}
                >
                  {(isAlarmActive || isWarnOrStaleActive) && !sirenMuted ? (
                    <div className="flex items-end gap-0.5 h-4" aria-hidden="true">
                      <span className="w-1 h-2.5 bg-white rounded-full sb-acoustic-bar" />
                      <span className="w-1 h-4 bg-white rounded-full sb-acoustic-bar" style={{ animationDelay: '0.15s' }} />
                      <span className="w-1 h-3 bg-white rounded-full sb-acoustic-bar" style={{ animationDelay: '0.3s' }} />
                    </div>
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="text-[11px] font-mono text-slate-500">
                    Simulated Safety Decision · Browser Audio Preview
                  </div>
                  <h4 className="font-bold text-sm text-slate-950">
                    {sirenMuted && isAlarmActive
                      ? 'Simulated Siren Silenced (TTP223 SELECT)'
                      : isAlarmActive
                      ? 'Simulated Buzzer Activation (Web Audio)'
                      : isFaultActive
                      ? 'Simulated Hardware Fault Lockout'
                      : overallState === 'STALE'
                      ? 'Simulated Stale Watchdog Alert'
                      : isWarnOrStaleActive
                      ? 'Simulated Pre-Alarm Condition'
                      : 'Simulated Standby State'}
                  </h4>
                </div>
              </div>

              <span
                className={`text-xs font-mono font-bold whitespace-nowrap shrink-0 ${
                  isAlarmActive || isFaultActive
                    ? 'text-rose-700'
                    : isWarnOrStaleActive
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }`}
              >
                {isAlarmActive || isFaultActive
                  ? '✖ '
                  : isWarnOrStaleActive
                  ? '▲ '
                  : '● '}
                {overallState}
              </span>
            </div>

            <p className="text-xs font-mono text-slate-600">{hazardReason}</p>
          </div>
        </div>

        {/* Right: Explicitly Labeled Simulated Previews & Real CRC-16-CCITT */}
        <div className="md:col-span-2 lg:col-span-3 space-y-4">
          {isAlarmActive ? (
            <div className="bg-rose-50 rounded-xl border-2 border-rose-300 p-4 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-rose-800">
                <span className="flex items-center gap-1.5 font-bold">
                  <SafeBreathShieldSymbol size={15} />
                  Notification Preview
                </span>
                <span>UI Preview</span>
              </div>
              <div className="font-bold text-xs text-rose-950">Simulated Hazard Alert Layout</div>
              <p className="text-[11px] text-rose-800 leading-tight">{hazardReason}</p>
              <div className="text-[10px] font-mono text-rose-700 pt-1 border-t border-rose-200">
                Simulated preview only — FCM client support requires backend push integration.
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-slate-950 font-semibold">Notification Preview</span>
                <span className="text-slate-400">Idle</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Displays a sample Android notification card when simulated inputs cross danger thresholds (FCM client support requires backend push integration).
              </p>
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5 font-semibold text-slate-950">
                <HardDrive className="w-3.5 h-3.5 text-slate-600" />
                Simulated Local Log
              </span>
              <button
                type="button"
                onClick={() => setCsvLogs((prev) => [prev[0]])}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                title="Clear simulated CSV buffer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>

            <div className="bg-slate-50 text-slate-900 rounded-lg p-3 h-36 overflow-y-auto font-mono text-[10.5px] space-y-1 leading-relaxed border border-slate-200">
              {csvLogs.map((row, idx) => (
                <div
                  key={idx}
                  className={idx === 0 ? 'text-slate-500 font-bold border-b border-slate-200 pb-0.5' : ''}
                >
                  {row}
                </div>
              ))}
            </div>

            <div className="text-[11px] text-slate-500 flex justify-between pt-0.5">
              <span>Example SD_MMC Row</span>
              <span className="tabular-nums">Seq #{sequenceId}</span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5 font-semibold text-slate-950">
                <Wifi className="w-3.5 h-3.5 text-emerald-700" />
                Example API Payload
              </span>
              <button
                type="button"
                onClick={async () => {
                  const jsonStr = JSON.stringify(
                    {
                      seq_id: sequenceId,
                      co_ppm: coPpm,
                      voc_ind: vocPpm,
                      lpg_ppm: lpgPpm,
                      temp_c: tempC,
                      sim_state: overallState,
                      alarm_flag: isAlarmActive,
                      crc16_ccitt: currentCrcHex,
                    },
                    null,
                    2
                  );
                  const ok = await copyToClipboard(jsonStr);
                  if (ok) {
                    setCopiedPayload(true);
                    window.setTimeout(() => setCopiedPayload(false), 2000);
                  }
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                title="Copy sample JSON frame"
              >
                {copiedPayload ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedPayload ? 'Copied' : 'Copy JSON'}</span>
              </button>
            </div>

            <pre className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[10.5px] text-slate-900 overflow-x-auto leading-relaxed">
{`{
  "seq_id": ${sequenceId},
  "co_ppm": ${coPpm},
  "voc_ind": ${vocPpm},
  "lpg_ppm": ${lpgPpm},
  "temp_c": ${tempC},
  "sim_state": "${overallState}",
  "alarm_flag": ${isAlarmActive},
  "crc16_ccitt": "${currentCrcHex}"
}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
