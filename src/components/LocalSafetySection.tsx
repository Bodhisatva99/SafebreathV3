import React from 'react';
import { Wifi, CheckCircle2 } from 'lucide-react';

export const LocalSafetySection: React.FC = () => {
  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <div className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-700">
          Autonomous Failsafe Architecture
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-950 leading-[1.08] text-balance">
          Local alarms never wait for an internet connection.
        </h2>

        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Cloud notifications deliver remote peace of mind, but a dropped router or ISP outage must never silence a hazard alarm. SafeBreath executes two decoupled operational loops in hardware.
        </p>
      </div>

      {/* Dual Loops Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Loop A */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <span className="text-xs font-mono font-semibold text-emerald-700">
              Loop A · Local Safety Core
            </span>
            <span className="text-xs font-mono text-emerald-700 font-semibold tabular-nums">
              &lt; 10 ms Design Target
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-950">Autonomous Physical Alarm</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Hardwired directly into the ESP32 DevKit (<code className="font-mono text-xs">dev_master</code>) core. Evaluates Schmitt-trigger hysteresis and sensor faults locally with zero network dependency.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[10px] text-slate-400">01</div>
              <div className="font-bold text-slate-950">Sensing</div>
              <div className="text-[10px] text-emerald-700">Multi-Gas</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[10px] text-slate-400">02</div>
              <div className="font-bold text-slate-950">Averaging</div>
              <div className="text-[10px] text-emerald-700">16x ADC Avg</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[10px] text-slate-400">03</div>
              <div className="font-bold text-slate-950">Hysteresis</div>
              <div className="text-[10px] text-emerald-700">ESP32 Core</div>
            </div>

            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
              <div className="text-[10px] text-emerald-700 font-bold">04</div>
              <div className="font-bold text-emerald-950">85 dB @10cm</div>
              <div className="text-[10px] text-emerald-700">Datasheet · GPIO 13</div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 text-xs text-slate-600 leading-relaxed flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-950">Zero Internet Dependency:</strong> Continues sounding the local acoustic siren, updating the 1.3&quot; ST7789 IPS display, and staying responsive to the 5x TTP223 capacitive touch navigation/select keys even if Wi-Fi is completely offline.
            </span>
          </div>
        </div>

        {/* Loop B */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <span className="text-xs font-mono font-semibold text-slate-700">
              Loop B · Cloud &amp; Archive
            </span>
            <span className="text-xs font-mono text-slate-500 font-semibold tabular-nums">
              5.55 s Med. (#755674794)
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-950">Remote Observability &amp; Audit Trail</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Managed asynchronously by the ESP32-CAM (<code className="font-mono text-xs">cam_gateway</code>) and 1-bit SD_MMC card. Archives CSV logs locally and streams telemetry to Supabase and the Android client while isolating storage degradation from sensing channels.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[10px] text-slate-400">01</div>
              <div className="font-bold text-slate-950">Frame</div>
              <div className="text-[10px] text-slate-600">UART Sync</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[10px] text-slate-400">02</div>
              <div className="font-bold text-slate-950">MicroSD</div>
              <div className="text-[10px] text-slate-600">1-Bit SD_MMC</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[10px] text-slate-400">03</div>
              <div className="font-bold text-slate-950">Supabase</div>
              <div className="text-[10px] text-slate-600">PostgreSQL</div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-900 space-y-1">
              <div className="text-[10px] text-slate-400 font-bold">04</div>
              <div className="font-bold text-white">Mobile Client</div>
              <div className="text-[10px] text-emerald-400">FCM Req. Backend</div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 text-xs text-slate-600 leading-relaxed flex items-start gap-2.5">
            <Wifi className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-950">Store-and-Forward Architecture:</strong> Gateway firmware commits telemetry continuously to MicroSD flash during outages and replays queued records when Wi-Fi connectivity resumes.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
