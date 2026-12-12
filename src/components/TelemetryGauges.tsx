import React from 'react';
import { Gauge, Thermometer, Wind, Volume2, RotateCw } from 'lucide-react';
import { Language, SensorStation } from '../types/edge';

interface TelemetryGaugesProps {
  lang: Language;
  station: SensorStation;
}

export const TelemetryGauges: React.FC<TelemetryGaugesProps> = ({ lang, station }) => {
  const isAr = lang === 'ar';

  const vibRatio = Math.min(100, (station.vibration / 1.5) * 100);
  const tempRatio = Math.min(100, (station.temperature / 120) * 100);
  const rpmRatio = Math.min(100, (station.rpm / 5000) * 100);
  const pressRatio = Math.min(100, (station.pressure / 50) * 100);

  const vibExceeded = station.vibration > 0.85;
  const tempExceeded = station.temperature > 80;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl p-4 flex flex-col justify-between">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-teal-400" />
          <h2 className="font-bold text-sm text-slate-200">
            {isAr ? 'عدادات القياس الصناعية للحافة' : 'Edge Telemetry Gauges'}
          </h2>
        </div>
        <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-slate-800 text-slate-300">
          {station.locationName}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        {/* 1. Vibration Meter (Threshold: 0.85 G) */}
        <div className={`p-3 rounded-lg border transition ${vibExceeded ? 'bg-rose-950/40 border-rose-500/60' : 'bg-slate-950/70 border-slate-800'}`}>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <span className={`w-2 h-2 rounded-full ${vibExceeded ? 'bg-rose-400 animate-ping' : 'bg-emerald-400'}`} />
              {isAr ? 'الاهتزاز (Vibration)' : 'Vibration'}
            </span>
            <span className="text-[10px] text-slate-500">MAX 0.85G</span>
          </div>

          <div className="flex items-baseline justify-between mt-1">
            <span className={`text-2xl font-black font-mono tracking-tight ${vibExceeded ? 'text-rose-400' : 'text-emerald-400'}`}>
              {station.vibration.toFixed(2)}
            </span>
            <span className="text-xs font-mono text-slate-400">G-force</span>
          </div>

          {/* Progress Bar with Limit Marker */}
          <div className="relative w-full h-2 bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${vibExceeded ? 'bg-rose-500' : 'bg-emerald-500'}`}
              style={{ width: `${vibRatio}%` }}
            />
            {/* Limit mark at 0.85/1.5 = 56.6% */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-rose-400/80"
              style={{ left: '56.6%' }}
              title="Threshold: 0.85 G"
            />
          </div>
        </div>

        {/* 2. Temperature Meter (Threshold: 80 °C) */}
        <div className={`p-3 rounded-lg border transition ${tempExceeded ? 'bg-rose-950/40 border-rose-500/60' : 'bg-slate-950/70 border-slate-800'}`}>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="flex items-center gap-1.5 font-medium">
              <Thermometer className={`w-3.5 h-3.5 ${tempExceeded ? 'text-rose-400' : 'text-sky-400'}`} />
              {isAr ? 'الحرارة (Temperature)' : 'Temperature'}
            </span>
            <span className="text-[10px] text-slate-500">MAX 80°C</span>
          </div>

          <div className="flex items-baseline justify-between mt-1">
            <span className={`text-2xl font-black font-mono tracking-tight ${tempExceeded ? 'text-rose-400' : 'text-sky-400'}`}>
              {station.temperature.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-400">°C</span>
          </div>

          {/* Progress Bar with Limit Marker */}
          <div className="relative w-full h-2 bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${tempExceeded ? 'bg-rose-500' : 'bg-sky-500'}`}
              style={{ width: `${tempRatio}%` }}
            />
            {/* Limit mark at 80/120 = 66.6% */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-rose-400/80"
              style={{ left: '66.6%' }}
              title="Threshold: 80 °C"
            />
          </div>
        </div>
      </div>

      {/* Auxiliary Industrial Channels: RPM, Hydraulic Pressure, Acoustic dB */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        {/* RPM */}
        <div className="bg-slate-950/80 border border-slate-800/80 p-2.5 rounded-lg flex flex-col justify-between">
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <RotateCw className="w-3 h-3 text-cyan-400" />
            <span>{isAr ? 'سرعة الدوران' : 'Speed'}</span>
          </div>
          <p className="text-lg font-bold font-mono text-slate-200 mt-1">
            {station.rpm.toLocaleString()}
          </p>
          <span className="text-[10px] text-slate-500">RPM</span>
        </div>

        {/* Pressure */}
        <div className="bg-slate-950/80 border border-slate-800/80 p-2.5 rounded-lg flex flex-col justify-between">
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <Wind className="w-3 h-3 text-amber-400" />
            <span>{isAr ? 'الضغط الهيدروليكي' : 'Pressure'}</span>
          </div>
          <p className="text-lg font-bold font-mono text-slate-200 mt-1">
            {station.pressure.toFixed(1)}
          </p>
          <span className="text-[10px] text-slate-500">bar</span>
        </div>

        {/* Acoustic dB */}
        <div className="bg-slate-950/80 border border-slate-800/80 p-2.5 rounded-lg flex flex-col justify-between">
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <Volume2 className="w-3 h-3 text-purple-400" />
            <span>{isAr ? 'مستوى الضوضاء' : 'Noise'}</span>
          </div>
          <p className="text-lg font-bold font-mono text-slate-200 mt-1">
            {station.acousticDb.toFixed(1)}
          </p>
          <span className="text-[10px] text-slate-500">dB(A)</span>
        </div>
      </div>
    </div>
  );
};
