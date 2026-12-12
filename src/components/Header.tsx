import React from 'react';
import { Activity, Radio, Cpu, Database, Globe, Layers, AlertTriangle } from 'lucide-react';
import { Language, EngineStats } from '../types/edge';

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  stats: EngineStats;
  onOpenArchitecture: () => void;
  onOpenSqlConsole: () => void;
  onQuickInject: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  onToggleLang,
  stats,
  onOpenArchitecture,
  onOpenSqlConsole,
  onQuickInject
}) => {
  const isAr = lang === 'ar';

  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Brand & Mission Title */}
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-slate-950 font-black text-xl">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                AURA-EDGE AI
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] uppercase font-mono font-bold bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 rounded">
                v2.4 Zero-Latency
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              {isAr
                ? 'منظومة المراقبة والتحليل اللحظي للمحركات والحساسات المكانية عبر Redis Streams & PostGIS'
                : 'Zero-latency edge telemetry, vibration anomaly detection & PostGIS spatial logging'}
            </p>
          </div>
        </div>

        {/* Live Status Indicators & Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* WebSocket Live Badge */}
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono transition-all ${
              stats.wsConnected
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 shadow-sm shadow-emerald-500/10'
                : 'bg-amber-950/60 border-amber-500/50 text-amber-300 animate-pulse'
            }`}
            title={`WebSocket Client: ${stats.socketId || 'Connecting...'}`}
          >
            <Radio className={`w-3.5 h-3.5 ${stats.wsConnected ? 'text-emerald-400 animate-pulse' : 'text-amber-400'}`} />
            <span>
              {stats.wsConnected ? 'WS Live' : 'Connecting...'}
            </span>
            <span className="text-[10px] text-slate-400 hidden xl:inline">
              ({stats.avgLatencyMs.toFixed(1)}ms)
            </span>
          </div>

          {/* Quick Anomaly Injection Button */}
          <button
            onClick={onQuickInject}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-950/80 hover:bg-rose-900 border border-rose-600/50 text-rose-200 text-xs rounded-lg font-bold transition shadow-sm hover:shadow-rose-900/30"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            <span>{isAr ? 'حقن عطل مفاجئ' : 'Inject Anomaly'}</span>
          </button>

          {/* PostGIS SQL Console Button */}
          <button
            onClick={onOpenSqlConsole}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs rounded-lg font-medium transition"
          >
            <Database className="w-3.5 h-3.5 text-sky-400" />
            <span>{isAr ? 'استعلامات PostGIS' : 'PostGIS SQL'}</span>
          </button>

          {/* Architecture Modal Button */}
          <button
            onClick={onOpenArchitecture}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs rounded-lg font-medium transition"
          >
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isAr ? 'هندسة النظام' : 'Architecture'}</span>
          </button>

          {/* Language Switcher */}
          <button
            onClick={onToggleLang}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs rounded-lg font-medium transition"
            aria-label="Toggle language"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isAr ? 'EN' : 'العربية'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
