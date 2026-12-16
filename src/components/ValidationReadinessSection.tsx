import React, { useState } from 'react';
import {
  ClipboardCheck,
  FileCode2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { ENDURANCE_BENCHMARK } from '../data/hardwareData';

interface ValidationTestItem {
  id: string;
  category: 'Endurance & Degraded Mode' | 'Metrology & Alarms' | 'Hardware & Telemetry';
  title: string;
  apparatus: string;
  acceptanceTarget: string;
  status: 'Verified (#755674794)' | 'Next Milestone';
}

const VALIDATION_PROTOCOLS: ValidationTestItem[] = [
  {
    id: 'END-01',
    category: 'Endurance & Degraded Mode',
    title: '4 h 37 min Continuous Integrated Endurance Run',
    apparatus: 'Portable prototype running Firmware f3.0rev4.0 (Session #755674794, 14 Dec 2026)',
    acceptanceTarget: '2,504 / 2,504 rows with all 4 validity flags, nano_online & ze07_online true; 0 faults',
    status: 'Verified (#755674794)',
  },
  {
    id: 'END-02',
    category: 'Endurance & Degraded Mode',
    title: 'Deliberate microSD Degraded-Mode Isolation',
    apparatus: 'Operator microSD removal & reinsertion + mobile hotspot off/on during active run',
    acceptanceTarget: '1,926 degraded rows isolated cleanly without flipping system_fault or corrupting gas validity',
    status: 'Verified (#755674794)',
  },
  {
    id: 'END-03',
    category: 'Endurance & Degraded Mode',
    title: 'Zero Event-Loss & Packet Counter Integrity',
    apparatus: 'Supabase sensor_logs_rows (2).csv audit across 2,504 sequential session records',
    acceptanceTarget: '0 ev_loss flags, 0 dropped_events, 5.55 s median interval (233.51 s max gap noted)',
    status: 'Verified (#755674794)',
  },
  {
    id: 'VAL-04',
    category: 'Metrology & Alarms',
    title: 'Reference-Gas Span Calibration (CO, MQ-135, MQ-6)',
    apparatus: 'Sealed chamber with certified CO/propane cylinders and reference air-quality instrument',
    acceptanceTarget: 'Replace firmware-derived unvalidated MQ curves with calibrated error bounds & uncertainty',
    status: 'Next Milestone',
  },
  {
    id: 'VAL-05',
    category: 'Metrology & Alarms',
    title: 'Controlled Alarm Threshold & Recovery Sweep',
    apparatus: 'Step gas exposure crossing CO 35/70 ppm and LPG 500/1500 ppm gates (0 alarms in #755674794)',
    acceptanceTarget: 'Measure threshold latency, false-trigger margin, hysteresis lock, and post-exposure recovery',
    status: 'Next Milestone',
  },
  {
    id: 'VAL-06',
    category: 'Metrology & Alarms',
    title: 'Fault & Open-Circuit Injection Check',
    apparatus: 'Disconnect nano_node A0/A1, ZE07 UART2 (16/17), and inject corrupt DHT22 (D2) checksum',
    acceptanceTarget: 'ST7789 IPS & Supabase mark SENSOR FAULT cleanly without masking failed probes as NORMAL',
    status: 'Next Milestone',
  },
  {
    id: 'VAL-07',
    category: 'Hardware & Telemetry',
    title: 'Repeated Full-Discharge 1S4P Battery Runtime',
    apparatus: 'Multiple complete discharge cycles across 4× 18650 cells + IP5310 with voltage/SoC logging',
    acceptanceTarget: 'Add battery voltage & state-of-charge fields to telemetry and quantify portable runtime',
    status: 'Next Milestone',
  },
  {
    id: 'VAL-08',
    category: 'Hardware & Telemetry',
    title: 'Dedicated Wi-Fi, Upload & SD State Instrumentation',
    apparatus: 'Expose timestamped Wi-Fi, cloud-upload, local-sampling, and SD availability fields in firmware',
    acceptanceTarget: 'Diagnose max record gaps (233.51 s in #755674794) separately from local 5.55 s sampling',
    status: 'Next Milestone',
  },
  {
    id: 'VAL-09',
    category: 'Hardware & Telemetry',
    title: 'Enclosure Acoustic SPL & Logic Timing',
    apparatus: 'Class-2 SPL meter @ 10 cm / 1 m outside metal mesh + logic probe on GPIO 13 buzzer drive',
    acceptanceTarget: 'Quantify physical enclosure SPL attenuation vs. 85 dB bare rating and < 10 ms MCU target',
    status: 'Next Milestone',
  },
  {
    id: 'VAL-10',
    category: 'Hardware & Telemetry',
    title: 'Long-Term Aging, Drift & Thermal/RH Cross-Sensitivity',
    apparatus: 'Multi-week ambient exposure across varying enclosure airflow and humidity profiles',
    acceptanceTarget: 'Document SnO2 baseline aging curves and multi-unit device_id isolation in production',
    status: 'Next Milestone',
  },
];

type MatrixFilter = 'all' | 'verified' | 'milestone';

export const ValidationReadinessSection: React.FC = () => {
  const [filter, setFilter] = useState<MatrixFilter>('all');

  const verifiedCount = VALIDATION_PROTOCOLS.filter((p) => p.status === 'Verified (#755674794)').length;
  const milestoneCount = VALIDATION_PROTOCOLS.length - verifiedCount;

  const items = VALIDATION_PROTOCOLS.filter((item) => {
    if (filter === 'verified') return item.status === 'Verified (#755674794)';
    if (filter === 'milestone') return item.status === 'Next Milestone';
    return true;
  });

  return (
    <div
      id="validation-matrix"
      className="scroll-mt-20 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700">
            <ClipboardCheck className="w-4 h-4 shrink-0" />
            <span>Measured Endurance Report &amp; Validation Matrix · Firmware f3.0rev4.0</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
            {ENDURANCE_BENCHMARK.elapsedDuration} Endurance Benchmark &amp; Next Validation Milestones
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Quantitative analysis of Supabase export{' '}
            <code className="font-mono text-[11px] text-slate-900">{ENDURANCE_BENCHMARK.sourceExport}</code> (
            <strong className="text-slate-950 font-semibold">
              {ENDURANCE_BENCHMARK.archiveTotalRecords.toLocaleString()} records across {ENDURANCE_BENCHMARK.archiveSessions} sessions
            </strong>
            , {ENDURANCE_BENCHMARK.archiveSpan}), isolating principal endurance Session{' '}
            <code className="font-mono text-[11px] text-emerald-700 font-semibold">#{ENDURANCE_BENCHMARK.sessionId}</code>{' '}
            ({ENDURANCE_BENCHMARK.testDate}).
          </p>
        </div>

        <div className="text-xs font-mono text-slate-500 self-start lg:self-auto shrink-0">
          Session #{ENDURANCE_BENCHMARK.sessionId} · 10-Protocol Audit
        </div>
      </div>

      {/* 4 Endurance Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
          <div className="text-[11px] font-mono text-slate-500">Session #{ENDURANCE_BENCHMARK.sessionId} Span</div>
          <div className="text-xl font-bold font-mono text-slate-950 tabular-nums">
            {ENDURANCE_BENCHMARK.elapsedDuration}
          </div>
          <div className="text-[11px] text-slate-600 font-mono">
            {ENDURANCE_BENCHMARK.testDate} · {ENDURANCE_BENCHMARK.windowIst}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
          <div className="text-[11px] font-mono text-slate-500">Channel &amp; Node Validity</div>
          <div className="text-xl font-bold font-mono text-emerald-700 tabular-nums">
            {ENDURANCE_BENCHMARK.allValidityTrue.toLocaleString()} / {ENDURANCE_BENCHMARK.sessionRecords.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-600">
            All 4 sensors + <code className="font-mono">nano_online</code> &amp; <code className="font-mono">ze07_online</code> true
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
          <div className="text-[11px] font-mono text-slate-500">Faults, Alarms &amp; Drops</div>
          <div className="text-xl font-bold font-mono text-slate-950 tabular-nums">
            0 / 0 / 0
          </div>
          <div className="text-[11px] text-slate-600">
            0 alarms · 0 faults · 0 thermal latches · 0 ev_loss
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
          <div className="text-[11px] font-mono text-slate-500">Sampling &amp; Degraded Mode</div>
          <div className="text-xl font-bold font-mono text-slate-950 tabular-nums">
            {ENDURANCE_BENCHMARK.medianIntervalSec} s med.
          </div>
          <div className="text-[11px] text-slate-600">
            {ENDURANCE_BENCHMARK.maxIntervalSec} s max gap · {ENDURANCE_BENCHMARK.degradedRecords.toLocaleString()} degraded rows
          </div>
        </div>
      </div>

      {/* Measured Telemetry Ranges + Degraded Mode & Enclosure Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span className="text-xs font-bold text-slate-950">
              Device-Reported Channel Values (#{ENDURANCE_BENCHMARK.sessionId})
            </span>
            <span className="text-[11px] font-mono text-amber-700 font-semibold">
              Unvalidated vs. Reference Gas
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50/70 text-slate-500 text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Channel</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Min</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Median</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Max</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-900">
                {ENDURANCE_BENCHMARK.channelRanges.map((row) => (
                  <tr key={row.channel} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-sans font-medium text-slate-950">{row.channel}</td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-slate-600">
                      {row.min} {row.unit}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums font-semibold text-slate-950">
                      {row.median} {row.unit}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-slate-900">
                      {row.max} {row.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-3 text-xs text-slate-600 leading-relaxed">
          <div className="font-bold text-slate-950 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Degraded-Mode &amp; Physical Hardware Scope</span>
          </div>
          <p>
            <strong className="text-slate-950">microSD &amp; Hotspot Exercise:</strong> Operator-performed microSD removal/reinsertion asserted{' '}
            <code className="font-mono text-[11px] text-slate-900">system_degraded</code> across{' '}
            <strong className="text-slate-950">{ENDURANCE_BENCHMARK.degradedRecords.toLocaleString()}</strong> rows while all 4 gas/climate validity flags and both controller online flags stayed true (<code className="font-mono text-[11px]">system_fault = false</code>). Separate mobile hotspot off/on cycling was also exercised while powered; because the CSV omits dedicated SD/Wi-Fi state timestamps, no exact reconnect duration is claimed.
          </p>
          <p>
            <strong className="text-slate-950">Portable Build &amp; Power Disclosure:</strong>{' '}
            {ENDURANCE_BENCHMARK.enclosureSummary} Because the CSV does not log battery voltage or state-of-charge, no certified battery capacity or full-discharge runtime is claimed yet.
          </p>
        </div>
      </div>

      {/* Filter Controls for Verification Matrix */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
          {[
            { id: 'all' as MatrixFilter, label: `All Protocols (${VALIDATION_PROTOCOLS.length})` },
            { id: 'verified' as MatrixFilter, label: `Verified #${ENDURANCE_BENCHMARK.sessionId} (${verifiedCount})` },
            { id: 'milestone' as MatrixFilter, label: `Next Milestones (${milestoneCount})` },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === btn.id ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] font-mono text-slate-500">
          {verifiedCount} verified in Session #{ENDURANCE_BENCHMARK.sessionId} · {milestoneCount} next validation milestones
        </span>
      </div>

      {/* Validation Matrix Table */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-600 font-mono text-[11px] border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-semibold">ID</th>
              <th className="py-3 px-4 font-semibold">Test Protocol</th>
              <th className="py-3 px-4 font-semibold">Apparatus / Evidence Basis</th>
              <th className="py-3 px-4 font-semibold">Observed Result / Target</th>
              <th className="py-3 px-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {items.map((item) => {
              const isVerified = item.status === 'Verified (#755674794)';
              return (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-950 whitespace-nowrap">{item.id}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-950">{item.title}</div>
                    <div className="text-[11px] font-mono text-slate-500">{item.category}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{item.apparatus}</td>
                  <td className="py-3 px-4 text-slate-900">{item.acceptanceTarget}</td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {isVerified ? (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.status}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-amber-700">
                        <span aria-hidden="true">○</span>
                        <span>{item.status}</span>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Integrity Notice */}
      <div className="flex items-start gap-2.5 text-[11px] font-mono text-slate-500">
        <FileCode2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <span>
          Scope &amp; Reproducibility: Statistics isolate Session #{ENDURANCE_BENCHMARK.sessionId} from {ENDURANCE_BENCHMARK.sourceExport} ({ENDURANCE_BENCHMARK.schemaColumns} columns). Certified gas-concentration claims, controlled alarm activation latency, and full-discharge battery metrics await dedicated chamber and voltage instrumentation.
        </span>
      </div>
    </div>
  );
};
