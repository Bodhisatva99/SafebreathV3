import React, { useState, useId } from 'react';
import { motion } from 'motion/react';
import { RefreshCw, AlertCircle, ShieldAlert, ShieldCheck, Clock, Cpu } from 'lucide-react';
import { useLiveTelemetry, LiveTelemetryState } from '../lib/useLiveTelemetry';
import {
  SHARED_THRESHOLDS,
  evaluateTelemetrySafety,
  formatUtcAndLocalDateTime,
} from '../lib/safetyConfig';

interface LiveTelemetryExperienceProps {
  telemetry?: LiveTelemetryState;
}

interface ChartConfig {
  id: 'co' | 'voc' | 'lpg';
  title: string;
  data: number[];
  warnLine: number;
  dangerLine: number;
  stroke: string;
  unit: string;
}

export const LiveTelemetryExperience: React.FC<LiveTelemetryExperienceProps> = ({
  telemetry,
}) => {
  const internalTelemetry = useLiveTelemetry();
  const activeTelemetry = telemetry ?? internalTelemetry;
  const [hoveredPoints, setHoveredPoints] = useState<Record<string, number | null>>({});
  const chartUid = useId().replace(/:/g, '');

  const {
    currentLog,
    historyLogs,
    isLoading,
    isRefreshing,
    error,
    lastFetchedAt,
    lastReceivedAt,
    cloudCreatedAt,
    hasTrueSampleTimestamp,
    availableDeviceIds,
    activeDeviceFilter,
    setActiveDeviceFilter,
    isRealtimeConnected,
    refresh,
  } = activeTelemetry;

  const evaluation = evaluateTelemetrySafety(currentLog, { checkCloudAge: true });
  const hasData = Boolean(currentLog);

  const getChannelStatusText = (
    stateVal: number | undefined,
    validFlag: boolean | undefined,
    hasRow: boolean
  ) => {
    if (!hasRow) {
      return {
        label: isLoading ? 'Syncing' : 'Unverified',
        textClass: 'text-slate-500',
        glyph: '○',
      };
    }
    if (validFlag === false) {
      return { label: 'Sensor Fault', textClass: 'text-rose-700 font-semibold', glyph: '✖' };
    }
    if (validFlag !== true) {
      return { label: 'Unverified', textClass: 'text-amber-700 font-semibold', glyph: '▲' };
    }
    if (evaluation.isStale) {
      return { label: 'Stale', textClass: 'text-amber-700 font-semibold', glyph: '▲' };
    }
    switch (stateVal) {
      case 2:
        return { label: 'Danger', textClass: 'text-rose-700 font-semibold', glyph: '✖' };
      case 1:
        return { label: 'Warning', textClass: 'text-amber-700 font-semibold', glyph: '▲' };
      case 0:
        return { label: 'Nominal', textClass: 'text-emerald-700 font-medium', glyph: '●' };
      default:
        return { label: 'Unverified', textClass: 'text-amber-700 font-semibold', glyph: '▲' };
    }
  };

  const renderValidityLabel = (validFlag: boolean | undefined) => {
    if (!currentLog) {
      return <span className="font-mono text-[11px] text-slate-400">Pending</span>;
    }
    if (validFlag === true) {
      return <span className="font-mono text-[11px] font-medium text-emerald-700">Valid</span>;
    }
    if (validFlag === false) {
      return <span className="font-mono text-[11px] font-semibold text-rose-700">Fault</span>;
    }
    return <span className="font-mono text-[11px] font-semibold text-amber-700">Unknown</span>;
  };

  const renderSubsystemLabel = (flag: boolean | undefined) => {
    if (!currentLog) return <strong className="text-slate-500">—</strong>;
    if (flag === true) return <strong className="text-emerald-700">Online</strong>;
    if (flag === false) return <strong className="text-rose-700">Offline</strong>;
    return <strong className="text-amber-700">Unknown</strong>;
  };

  const renderPrecisionChart = (cfg: ChartConfig) => {
    const { id, title, data, warnLine, dangerLine, stroke, unit } = cfg;

    if (isLoading && data.length === 0) {
      return (
        <div
          className="h-24 rounded-lg bg-slate-100 animate-pulse"
          aria-label={`Loading ${title} chart`}
        />
      );
    }

    if (!data || data.length === 0) {
      return (
        <div className="h-24 text-slate-400 text-xs font-mono flex items-center justify-center border border-dashed border-slate-200 rounded-lg">
          Awaiting live telemetry points
        </div>
      );
    }

    const width = 260;
    const height = 90;
    const padTop = 10;
    const padBottom = 10;
    const plotH = height - padTop - padBottom;

    const peakVal = Math.max(...data);
    const effectiveMin = 0;
    const baseCap = peakVal > warnLine * 1.15 ? dangerLine * 1.1 : warnLine * 1.25;
    const effectiveMax = Math.max(baseCap, peakVal * 1.12, 1);
    const range = effectiveMax - effectiveMin;

    const yForValue = (v: number) =>
      padTop + (1 - Math.min(1, Math.max(0, (v - effectiveMin) / range))) * plotH;

    const coords = data.map((val, idx) => {
      const x = data.length > 1 ? (idx / (data.length - 1)) * width : width / 2;
      const y = yForValue(val);
      return { x, y, val, row: historyLogs[idx] };
    });

    const linePoints = coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath =
      coords.length > 1
        ? `M ${coords[0].x.toFixed(1)},${height - padBottom} ` +
          coords.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') +
          ` L ${coords[coords.length - 1].x.toFixed(1)},${height - padBottom} Z`
        : '';

    const warnY = yForValue(warnLine);
    const dangerY = dangerLine <= effectiveMax ? yForValue(dangerLine) : null;
    const labelsTooClose = dangerY !== null && Math.abs(warnY - dangerY) < 12;

    const hoverIdx = hoveredPoints[id] ?? null;
    const activePoint =
      hoverIdx !== null && coords[hoverIdx] ? coords[hoverIdx] : coords[coords.length - 1];
    const activeClock = activePoint.row?.created_at
      ? new Date(activePoint.row.created_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      : '';
    const gradId = `prec-grad-${id}-${chartUid}`;

    const handleKeyScrub = (e: React.KeyboardEvent<SVGSVGElement>) => {
      if (coords.length <= 1) return;
      const curr = hoveredPoints[id] ?? coords.length - 1;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setHoveredPoints((prev) => ({ ...prev, [id]: Math.max(0, curr - 1) }));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setHoveredPoints((prev) => ({ ...prev, [id]: Math.min(coords.length - 1, curr + 1) }));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setHoveredPoints((prev) => ({ ...prev, [id]: 0 }));
      } else if (e.key === 'End') {
        e.preventDefault();
        setHoveredPoints((prev) => ({ ...prev, [id]: coords.length - 1 }));
      } else if (e.key === 'Escape') {
        setHoveredPoints((prev) => ({ ...prev, [id]: null }));
      }
    };

    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 tabular-nums h-4">
          {hoverIdx !== null && activePoint ? (
            <span className="text-slate-900 font-semibold truncate">
              {activeClock ? `${activeClock} · ` : ''}#{activePoint.row?.seq_id ?? '—'} ·{' '}
              {activePoint.val} {unit}
            </span>
          ) : (
            <span>Last {data.length} frames</span>
          )}
          <span className="shrink-0">Peak {peakVal} {unit}</span>
        </div>

        <svg
          className="w-full h-24 overflow-visible cursor-crosshair touch-pan-y focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 rounded"
          viewBox={`0 0 ${width} ${height}`}
          tabIndex={0}
          role="img"
          aria-label={`${title} history chart (${data.length} samples, peak ${peakVal} ${unit}). Use left or right arrow keys to inspect individual frames.`}
          onKeyDown={handleKeyScrub}
          onBlur={() => setHoveredPoints((prev) => ({ ...prev, [id]: null }))}
          onMouseLeave={() => setHoveredPoints((prev) => ({ ...prev, [id]: null }))}
          onTouchEnd={() => setHoveredPoints((prev) => ({ ...prev, [id]: null }))}
          onTouchMove={(e) => {
            if (coords.length <= 1 || !e.touches[0]) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = Math.max(0, Math.min(1, (e.touches[0].clientX - rect.left) / rect.width));
            const idx = Math.round(relX * (coords.length - 1));
            setHoveredPoints((prev) => ({ ...prev, [id]: idx }));
          }}
          onMouseMove={(e) => {
            if (coords.length <= 1) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const idx = Math.round(relX * (coords.length - 1));
            setHoveredPoints((prev) => ({ ...prev, [id]: idx }));
          }}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.16" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Baseline & mid-grid hairlines */}
          <line x1="0" y1={height - padBottom} x2={width} y2={height - padBottom} stroke="#e2e8f0" strokeWidth="1" />
          <line x1="0" y1={padTop + plotH * 0.5} x2={width} y2={padTop + plotH * 0.5} stroke="#f1f5f9" strokeWidth="1" />

          {/* Subtle Y-axis min/max bounds */}
          <text x="2" y={padTop + 6} fill="#94a3b8" fontSize="7.5" fontFamily="IBM Plex Mono, monospace">
            {Math.round(effectiveMax)}
          </text>
          <text x="2" y={height - padBottom - 2} fill="#94a3b8" fontSize="7.5" fontFamily="IBM Plex Mono, monospace">
            0
          </text>

          {/* Warn threshold dashed rule */}
          <line
            x1="0"
            y1={warnY}
            x2={width}
            y2={warnY}
            stroke="#d97706"
            strokeWidth="1"
            strokeDasharray="3 3"
            strokeOpacity="0.65"
          />
          <text
            x={width - 2}
            y={labelsTooClose ? Math.min(height - padBottom - 2, warnY + 9) : Math.max(9, warnY - 3)}
            textAnchor="end"
            fill="#b45309"
            fontSize="8"
            fontFamily="IBM Plex Mono, monospace"
          >
            WARN {warnLine}
          </text>

          {/* Danger threshold dashed rule when in frame */}
          {dangerY !== null && (
            <>
              <line
                x1="0"
                y1={dangerY}
                x2={width}
                y2={dangerY}
                stroke="#e11d48"
                strokeWidth="1"
                strokeDasharray="3 3"
                strokeOpacity="0.65"
              />
              <text
                x="24"
                y={Math.max(9, dangerY - 3)}
                fill="#be123c"
                fontSize="8"
                fontFamily="IBM Plex Mono, monospace"
              >
                DANGER {dangerLine}
              </text>
            </>
          )}

          {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
          <motion.polyline
            key={`${id}-${data.length}`}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            fill="none"
            stroke={stroke}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={linePoints}
          />

          {/* Interactive Crosshair Vertical Rule + Active Marker */}
          {hoverIdx !== null && activePoint && (
            <motion.line
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.12 }}
              x1={activePoint.x}
              y1={padTop}
              x2={activePoint.x}
              y2={height - padBottom}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
          )}
          {isRealtimeConnected && hoverIdx === null && (
            <motion.circle
              cx={activePoint.x}
              cy={activePoint.y}
              fill="none"
              stroke={stroke}
              strokeWidth="1.25"
              initial={{ r: 3.5, opacity: 0.65 }}
              animate={{ r: 8.5, opacity: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
            />
          )}
          <motion.circle
            animate={{ cx: activePoint.x, cy: activePoint.y }}
            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            r={hoverIdx !== null ? 4.2 : 3.2}
            fill={stroke}
            stroke="#ffffff"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    );
  };

  const coData = historyLogs.map((l) => Number(l.co_ppm) || 0);
  const vocData = historyLogs.map((l) => Number(l.voc_ppm) || 0);
  const lpgData = historyLogs.map((l) => Number(l.lpg_ppm) || 0);

  const coState = getChannelStatusText(currentLog?.state_co, currentLog?.co_valid, hasData);
  const vocState = getChannelStatusText(currentLog?.state_voc, currentLog?.voc_valid, hasData);
  const lpgState = getChannelStatusText(currentLog?.state_lpg, currentLog?.lpg_valid, hasData);

  const formattedLastFetch = lastFetchedAt ? lastFetchedAt.toLocaleTimeString() : 'Pending';
  const formattedLastReceived = lastReceivedAt ? lastReceivedAt.toLocaleTimeString() : 'Pending';
  const formattedCloudTimestamp = cloudCreatedAt
    ? formatUtcAndLocalDateTime(cloudCreatedAt.toISOString())
    : '—';

  const renderMetricValue = (val: number | undefined, invalid?: boolean) => {
    if (isLoading && !currentLog) {
      return (
        <span className="inline-block h-9 w-20 rounded-md bg-slate-100 animate-pulse align-middle" />
      );
    }
    if (currentLog && invalid === false) {
      return <span className="text-rose-700 text-2xl">FAULT</span>;
    }
    if (val === undefined || val === null || !Number.isFinite(val)) {
      return '—';
    }
    return val;
  };

  const statusHeadlineTone =
    evaluation.status === 'NORMAL'
      ? 'text-emerald-700'
      : evaluation.status === 'DANGER' || evaluation.status === 'SENSOR FAULT'
      ? 'text-rose-700'
      : 'text-amber-700';

  const statusGlyph =
    evaluation.status === 'NORMAL'
      ? '●'
      : evaluation.status === 'DANGER' || evaluation.status === 'SENSOR FAULT'
      ? '✖'
      : '▲';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-7 space-y-5">
      {/* Live Cloud Stream & Fail-Safe Status Ribbon */}
      <div
        aria-live="polite"
        className="rounded-xl bg-slate-50 border border-slate-200 px-5 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
      >
        <div className="flex items-start sm:items-center gap-3">
          {evaluation.status === 'NORMAL' ? (
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
          ) : evaluation.status === 'STALE' ? (
            <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          ) : (
            <ShieldAlert
              className={`w-5 h-5 shrink-0 mt-0.5 sm:mt-0 ${
                evaluation.status === 'DANGER' || evaluation.status === 'SENSOR FAULT'
                  ? 'text-rose-700'
                  : 'text-amber-700'
              }`}
            />
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className={`font-bold tracking-tight ${statusHeadlineTone}`}>
                {isLoading && !currentLog
                  ? '○ SYNCING TELEMETRY…'
                  : `${statusGlyph} ${evaluation.headline}`}
              </span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span className="text-slate-500">
                {error
                  ? 'Stream error'
                  : isRealtimeConnected
                  ? 'Supabase Realtime Active'
                  : 'Fallback Polling Active'}
              </span>
            </div>
            <div className="text-xs text-slate-600 mt-1">
              {isLoading && !currentLog
                ? 'Establishing Supabase Realtime subscription to public.sensor_logs…'
                : evaluation.reason}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-mono text-slate-500 tabular-nums">
          {availableDeviceIds.length > 0 ? (
            <label className="inline-flex items-center gap-1.5 text-[11px]">
              <Cpu className="w-3.5 h-3.5 text-slate-500" />
              <select
                aria-label="Filter live stream by hardware device ID"
                value={activeDeviceFilter}
                onChange={(e) => setActiveDeviceFilter(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-900 font-mono text-[11px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40"
              >
                <option value="all">All Devices</option>
                {availableDeviceIds.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px]">
              <Cpu className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Node:{' '}
                <strong className="text-slate-900">
                  {currentLog?.device_id || 'Single-Node Stream'}
                </strong>
              </span>
            </span>
          )}

          <span className="text-slate-300" aria-hidden="true">·</span>
          <span>
            Record <strong className="text-slate-900">{currentLog ? `#${currentLog.id}` : '—'}</strong>
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span>
            Packet <strong className="text-slate-900">{currentLog ? `#${currentLog.seq_id}` : '—'}</strong>
          </span>
          <span className="hidden md:inline text-slate-300" aria-hidden="true">·</span>
          <span className="hidden md:inline">
            Session <strong className="text-slate-900">{currentLog ? `#${currentLog.session_id}` : '—'}</strong>
          </span>

          <button
            type="button"
            onClick={refresh}
            disabled={isLoading || isRefreshing}
            className="ml-auto sm:ml-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-900 font-sans font-semibold text-xs transition-colors disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 whitespace-nowrap"
            aria-label="Refresh telemetry stream"
          >
            <RefreshCw className={`w-3 h-3 ${isLoading || isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Explicit Error Notice (if query failed) */}
      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="px-3.5 py-1.5 rounded-lg bg-rose-700 text-white font-semibold hover:bg-rose-800 transition-colors self-start sm:self-auto cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* 3 Primary Gas Channels with Calibrated Scientific Threshold Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* CO */}
        <div className="rounded-xl bg-slate-50/60 border border-slate-200 p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-mono text-slate-500 font-semibold">
                Carbon Monoxide
              </span>
              <span className={`font-mono text-[11px] ${coState.textClass}`}>
                {coState.glyph} {coState.label}
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-bold font-mono text-slate-950 tabular-nums tracking-tight">
                {renderMetricValue(currentLog?.co_ppm, currentLog?.co_valid)}
              </span>
              <span className="text-xs font-mono uppercase text-slate-400">ppm</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between font-mono">
              <span>ZE07-CO · T90 &le; 60 s</span>
              {renderValidityLabel(currentLog?.co_valid)}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200">
            {renderPrecisionChart({
              id: 'co',
              title: 'Carbon Monoxide (CO)',
              data: coData,
              warnLine: SHARED_THRESHOLDS.co.warnEnter,
              dangerLine: SHARED_THRESHOLDS.co.dangerEnter,
              stroke: '#0f172a',
              unit: 'ppm',
            })}
          </div>
        </div>

        {/* VOC Broadband Air Quality Indicator */}
        <div className="rounded-xl bg-slate-50/60 border border-slate-200 p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-mono text-slate-500 font-semibold">
                Air Quality / VOC
              </span>
              <span className={`font-mono text-[11px] ${vocState.textClass}`}>
                {vocState.glyph} {vocState.label}
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-bold font-mono text-slate-950 tabular-nums tracking-tight">
                {renderMetricValue(currentLog?.voc_ppm, currentLog?.voc_valid)}
              </span>
              <span className="text-xs font-mono uppercase text-slate-400">ind.</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between font-mono">
              <span>MQ-135 · 32x ADC Avg</span>
              {renderValidityLabel(currentLog?.voc_valid)}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200">
            {renderPrecisionChart({
              id: 'voc',
              title: 'Air Quality / VOC Indicator',
              data: vocData,
              warnLine: SHARED_THRESHOLDS.voc.warnEnter,
              dangerLine: SHARED_THRESHOLDS.voc.dangerEnter,
              stroke: '#059669',
              unit: 'ind.',
            })}
          </div>
        </div>

        {/* LPG */}
        <div className="rounded-xl bg-slate-50/60 border border-slate-200 p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-mono text-slate-500 font-semibold">
                Combustible LPG
              </span>
              <span className={`font-mono text-[11px] ${lpgState.textClass}`}>
                {lpgState.glyph} {lpgState.label}
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-bold font-mono text-slate-950 tabular-nums tracking-tight">
                {renderMetricValue(currentLog?.lpg_ppm, currentLog?.lpg_valid)}
              </span>
              <span className="text-xs font-mono uppercase text-slate-400">ppm</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between font-mono">
              <span>MQ-6 · 32x ADC Avg</span>
              {renderValidityLabel(currentLog?.lpg_valid)}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200">
            {renderPrecisionChart({
              id: 'lpg',
              title: 'Combustible LPG',
              data: lpgData,
              warnLine: SHARED_THRESHOLDS.lpg.warnEnter,
              dangerLine: SHARED_THRESHOLDS.lpg.dangerEnter,
              stroke: '#0284c7',
              unit: 'ppm',
            })}
          </div>
        </div>
      </div>

      {/* Secondary Ambient Climate & Packet Integrity Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl bg-slate-50/60 border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 font-semibold">
              <span>Ambient Temperature</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              {renderValidityLabel(currentLog?.dht_valid)}
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-slate-950 tabular-nums">
                {renderMetricValue(currentLog?.temp, currentLog?.dht_valid)}
              </span>
              <span className="text-xs font-mono text-slate-400">°C</span>
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              DHT22 (±0.5 °C) · High Heat &ge; 45.0 °C (Clears &lt; 40.0 °C)
            </div>
          </div>

          <div className="sm:w-44 space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>0°C</span>
              <span className="text-amber-700">40°C</span>
              <span>60°C</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden relative">
              {/* Calibrated threshold tick lines (40C warn / 45C danger) */}
              <div className="absolute top-0 bottom-0 left-[66.6%] w-px bg-amber-600/70 z-10" aria-hidden="true" />
              <div className="absolute top-0 bottom-0 left-[75%] w-px bg-rose-600/70 z-10" aria-hidden="true" />
              <motion.div
                initial={false}
                animate={{
                  width: `${
                    currentLog && Number.isFinite(currentLog.temp)
                      ? Math.max(4, Math.min(100, (currentLog.temp / 60) * 100))
                      : 0
                  }%`,
                }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  currentLog && currentLog.temp >= 45
                    ? 'bg-rose-600'
                    : currentLog && currentLog.temp >= 40
                    ? 'bg-amber-500'
                    : 'bg-slate-800'
                }`}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50/60 border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 font-semibold">
              <span>Relative Humidity &amp; Link</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              {renderValidityLabel(currentLog?.dht_valid)}
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-bold font-mono text-slate-950 tabular-nums">
                {renderMetricValue(currentLog?.hum, currentLog?.dht_valid)}
              </span>
              <span className="text-xs font-mono text-slate-400">% RH</span>
            </div>
            <div className="text-[11px] font-mono text-slate-500">
              DHT22 (±2% RH) · Event Loss:{' '}
              <span
                className={
                  !currentLog
                    ? 'text-slate-500'
                    : currentLog.ev_loss || (currentLog.dropped_events ?? 0) > 0
                    ? 'text-amber-700 font-semibold'
                    : 'text-slate-700 font-medium'
                }
              >
                {!currentLog ? '—' : `${currentLog.dropped_events ?? 0} dropped`}
              </span>
            </div>
          </div>

          <div className="sm:w-44 space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden relative">
              <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-400/50 z-10" aria-hidden="true" />
              <motion.div
                initial={false}
                animate={{
                  width: `${
                    currentLog && Number.isFinite(currentLog.hum)
                      ? Math.max(4, Math.min(100, currentLog.hum))
                      : 0
                  }%`,
                }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="h-full rounded-full bg-emerald-600"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Hardware Diagnostics & Separated Timestamps */}
      <div className="px-5 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-500 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 sm:gap-5">
          <span>
            Nano: {renderSubsystemLabel(currentLog?.nano_online)}
          </span>
          <span>
            ZE07-CO: {renderSubsystemLabel(currentLog?.ze07_online)}
          </span>
          <span>
            Sys Fault:{' '}
            <strong
              className={
                !currentLog
                  ? 'text-slate-500'
                  : currentLog.system_fault === true
                  ? 'text-rose-700'
                  : currentLog.system_fault === false
                  ? 'text-slate-900'
                  : 'text-amber-700'
              }
            >
              {!currentLog
                ? '—'
                : currentLog.system_fault === true
                ? 'Active'
                : currentLog.system_fault === false
                ? 'None'
                : 'Unknown'}
            </strong>
          </span>
          <span>
            Degraded:{' '}
            <strong
              className={
                !currentLog
                  ? 'text-slate-500'
                  : currentLog.system_degraded === true
                  ? 'text-amber-700'
                  : 'text-slate-900'
              }
            >
              {!currentLog ? '—' : currentLog.system_degraded ? 'Yes' : 'No'}
            </strong>
          </span>
          <span>
            Data Age:{' '}
            <strong
              className={`tabular-nums ${
                !currentLog || typeof currentLog.data_age_ms !== 'number'
                  ? 'text-amber-700'
                  : currentLog.data_age_ms > 15000
                  ? 'text-amber-700'
                  : 'text-slate-900'
              }`}
            >
              {currentLog && typeof currentLog.data_age_ms === 'number'
                ? currentLog.data_age_ms >= 1000
                  ? `${currentLog.data_age_ms} ms (${(currentLog.data_age_ms / 1000).toFixed(1)}s)`
                  : `${currentLog.data_age_ms} ms`
                : '—'}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 text-[11px] tabular-nums">
          <span>
            {hasTrueSampleTimestamp ? 'Hardware Sampled' : 'Cloud Insert'}:{' '}
            <strong className="text-slate-900">{formattedCloudTimestamp}</strong>
          </span>
          <span>
            Realtime Recv: <strong className="text-slate-900">{formattedLastReceived}</strong>
          </span>
          <span>
            Last DB Fetch: <strong className="text-slate-900">{formattedLastFetch}</strong>
          </span>
          <span>
            Firmware: <strong className="text-slate-900">{currentLog?.firmware_rev || 'f3.0rev4.0 (32x ADC)'}</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
