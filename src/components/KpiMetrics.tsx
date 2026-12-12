import React from 'react';
import { Activity, ShieldCheck, Zap, AlertOctagon, Timer } from 'lucide-react';
import { Language, EngineStats } from '../types/edge';

interface KpiMetricsProps {
  lang: Language;
  stats: EngineStats;
}

export const KpiMetrics: React.FC<KpiMetricsProps> = ({ lang, stats }) => {
  const isAr = lang === 'ar';

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* 1. Overall System Status */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-lg hover:border-slate-700 transition">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400">
            {isAr ? 'الحالة العامة للنظام' : 'System Health Status'}
          </span>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
        <p className="text-xl font-bold text-emerald-400 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span>{isAr ? 'تشغيل مثالي (Peak Speed)' : 'Peak Speed (Normal)'}</span>
        </p>
        <p className="text-[11px] text-slate-500 mt-1">
          {isAr ? 'Redis Streams zero-loss mode' : 'Redis Streams zero-loss mode'}
        </p>
      </div>

      {/* 2. Processed Telemetry Count */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-lg hover:border-slate-700 transition">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400">
            {isAr ? 'البيانات المعالجة' : 'Processed Telemetry'}
          </span>
          <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400">
            <Activity className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-bold font-mono text-sky-400">
          {stats.processedCount.toLocaleString()} <span className="text-sm font-sans text-slate-400 font-normal">{isAr ? 'وحدة' : 'events'}</span>
        </p>
        <p className="text-[11px] text-slate-500 mt-1">
          {isAr ? 'معدل تدفق: ~500ms / قراءة' : 'Throughput: ~500ms stream'}
        </p>
      </div>

      {/* 3. Critical Anomaly Count */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-lg hover:border-slate-700 transition">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400">
            {isAr ? 'التنبيهات الحرجة المسجلة' : 'Critical Spatial Anomalies'}
          </span>
          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
            <AlertOctagon className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-bold font-mono text-rose-400">
          {stats.alertsCount} <span className="text-sm font-sans text-slate-400 font-normal">{isAr ? 'خطر مسجل' : 'incidents'}</span>
        </p>
        <p className="text-[11px] text-slate-500 mt-1">
          {isAr ? 'Vib > 0.85G أو Temp > 80°C' : 'Vib > 0.85G or Temp > 80°C'}
        </p>
      </div>

      {/* 4. Sub-Millisecond Response Latency */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl shadow-lg hover:border-slate-700 transition">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-400">
            {isAr ? 'زمن الاستجابة الحركي' : 'Edge Inference Latency'}
          </span>
          <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400">
            <Timer className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-bold font-mono text-teal-300">
          0.4ms <span className="text-xs font-sans text-emerald-400 font-semibold">{isAr ? 'فائق السرعة' : 'Ultra-Fast'}</span>
        </p>
        <p className="text-[11px] text-slate-500 mt-1">
          {isAr ? 'مزامنة PostGIS فورية' : 'PostGIS GIST spatial index'}
        </p>
      </div>
    </section>
  );
};
