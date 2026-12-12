import React, { useState } from 'react';
import { Play, Pause, AlertTriangle, Sliders, Zap, RefreshCw, Send } from 'lucide-react';
import { Language, SensorStation } from '../types/edge';

interface SimulatorControlsProps {
  lang: Language;
  stations: SensorStation[];
  selectedStationId: string;
  onSelectStationId: (id: string) => void;
  isActive: boolean;
  onToggleActive: () => void;
  speedMs: number;
  onChangeSpeed: (ms: number) => void;
  onInjectAnomaly: (sensorId: string, vib: number, temp: number) => void;
}

export const SimulatorControls: React.FC<SimulatorControlsProps> = ({
  lang,
  stations,
  selectedStationId,
  onSelectStationId,
  isActive,
  onToggleActive,
  speedMs,
  onChangeSpeed,
  onInjectAnomaly
}) => {
  const isAr = lang === 'ar';
  const [customVib, setCustomVib] = useState<number>(1.18);
  const [customTemp, setCustomTemp] = useState<number>(92.5);

  const handleQuickInject = () => {
    onInjectAnomaly(selectedStationId, 1.18, 92.5);
  };

  const handleCustomInject = () => {
    onInjectAnomaly(selectedStationId, customVib, customTemp);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl p-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <h2 className="font-bold text-sm text-slate-200">
            {isAr ? 'محاكي الحساسات الحية وتدفقات Redis' : 'Redis Stream Telemetry Controller'}
          </h2>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="text-slate-400">Stream:</span>
          <span className="text-emerald-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            aura:sensors:stream
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3.5 text-xs">
        {/* 1. Stream Rate & Execution State */}
        <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 font-medium">
              {isAr ? 'حالة البث والتدفق' : 'Stream Pipeline State'}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                isActive ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {isActive ? (isAr ? 'نشط (200ms)' : 'ACTIVE') : (isAr ? 'متوقف' : 'PAUSED')}
            </span>
          </div>

          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={onToggleActive}
              className={`flex-1 py-1.5 px-3 rounded flex items-center justify-center gap-1.5 font-bold transition ${
                isActive
                  ? 'bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-500/40'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black'
              }`}
            >
              {isActive ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إيقاف مؤقت' : 'Pause'}</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تشغيل البث' : 'Start'}</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{isAr ? 'سرعة التوليد:' : 'Rate:'}</span>
            <div className="flex gap-1 font-mono">
              {[200, 500, 1000].map((ms) => (
                <button
                  key={ms}
                  onClick={() => onChangeSpeed(ms)}
                  className={`px-2 py-0.5 rounded border transition ${
                    speedMs === ms
                      ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400'
                      : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {ms}ms
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Target Station Selection */}
        <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
          <span className="text-slate-400 font-medium mb-1">
            {isAr ? 'المحطة المستهدفة بالحقن' : 'Target Injection Station'}
          </span>
          <select
            value={selectedStationId}
            onChange={(e) => onSelectStationId(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded p-2 outline-none font-mono mb-2"
          >
            {stations.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id} - {isAr ? s.nameAr : s.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleQuickInject}
            className="w-full py-1.5 px-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/30 transition text-xs"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{isAr ? '⚡ حقن فوري (1.18G | 92.5°C)' : '⚡ Quick Anomaly (1.18G | 92.5°C)'}</span>
          </button>
        </div>

        {/* 3. Custom Anomaly Sliders */}
        <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-slate-400">{isAr ? 'اهتزاز مخصص:' : 'Custom Vibration:'}</span>
            <span className="font-mono font-bold text-rose-400">{customVib.toFixed(2)} G</span>
          </div>
          <input
            type="range"
            min="0.2"
            max="1.6"
            step="0.05"
            value={customVib}
            onChange={(e) => setCustomVib(parseFloat(e.target.value))}
            className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 mb-2"
          />

          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-slate-400">{isAr ? 'حرارة مخصصة:' : 'Custom Temp:'}</span>
            <span className="font-mono font-bold text-rose-400">{customTemp.toFixed(1)} °C</span>
          </div>
          <input
            type="range"
            min="40"
            max="115"
            step="1"
            value={customTemp}
            onChange={(e) => setCustomTemp(parseFloat(e.target.value))}
            className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 mb-2"
          />

          <button
            onClick={handleCustomInject}
            className="w-full py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded flex items-center justify-center gap-1 font-medium transition text-[11px]"
          >
            <Send className="w-3 h-3 text-cyan-400" />
            <span>{isAr ? 'إرسال القراءة للحافة' : 'Send Custom Telemetry'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
