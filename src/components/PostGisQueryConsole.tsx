import React, { useState } from 'react';
import { X, Database, Play, CheckCircle2, Terminal, Code2, Clock } from 'lucide-react';
import { Language } from '../types/edge';

interface PostGisQueryConsoleProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
}

export const PostGisQueryConsole: React.FC<PostGisQueryConsoleProps> = ({
  lang,
  isOpen,
  onClose
}) => {
  const isAr = lang === 'ar';
  const [selectedPreset, setSelectedPreset] = useState<string>('radius');
  const [radiusKm, setRadiusKm] = useState<number>(120);
  const [executing, setExecuting] = useState<boolean>(false);
  const [queryResult, setQueryResult] = useState<any | null>(null);

  if (!isOpen) return null;

  const presets = [
    {
      id: 'radius',
      title: isAr ? 'استعلام النطاق المكاني ST_DWithin' : 'Radius Search ST_DWithin',
      sql: `SELECT sensor_id, ST_AsText(location) as geom, ST_Distance_Sphere(location, ST_SetSRID(ST_MakePoint(6.2622, 36.4511), 4326)) / 1000 AS dist_km FROM sensor_logs WHERE ST_DWithin(location::geography, ST_SetSRID(ST_MakePoint(6.2622, 36.4511), 4326)::geography, ${radiusKm * 1000}) ORDER BY dist_km ASC;`
    },
    {
      id: 'aggregation',
      title: isAr ? 'تجميع التنبيهات والأعطال GROUP BY' : 'Anomaly Aggregate Metrics',
      sql: `SELECT sensor_id, COUNT(*) as anomaly_count, AVG(vibration) as avg_vib, MAX(temperature) as max_temp FROM sensor_logs GROUP BY sensor_id;`
    },
    {
      id: 'gist_index',
      title: isAr ? 'خطة التنفيذ وفهرس GIST المكاني' : 'EXPLAIN ANALYZE GIST Index',
      sql: `EXPLAIN ANALYZE SELECT * FROM sensor_logs WHERE location && ST_MakeEnvelope(5.5, 35.5, 7.5, 37.5, 4326);`
    }
  ];

  const handleRunQuery = async () => {
    setExecuting(true);
    try {
      const res = await fetch('/api/v1/spatial/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          queryType: selectedPreset === 'radius' ? 'within_radius' : 'metrics',
          radiusKm
        })
      });
      const data = await res.json();
      setQueryResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setExecuting(false);
    }
  };

  const activePreset = presets.find((p) => p.id === selectedPreset) || presets[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900/95 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-slate-100">
                {isAr ? 'وحدة الاستعلامات المكانية PostGIS SQL Console' : 'PostGIS Spatial Query Engine'}
              </h2>
              <p className="text-xs text-slate-400">
                {isAr ? 'اختبار العمليات الجغرافية المتقدمة والفهارس المكانية GIST' : 'Test high-performance PostGIS spatial operators & GIST indices'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6 space-y-5 text-sm text-slate-300 font-sans">
          {/* Preset Buttons */}
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset.id}
                onClick={() => {
                  setSelectedPreset(preset.id);
                  setQueryResult(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  selectedPreset === preset.id
                    ? 'bg-sky-950 text-sky-300 border-sky-500/60 shadow-sm'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {preset.title}
              </button>
            ))}
          </div>

          {/* Radius selector for radius query */}
          {selectedPreset === 'radius' && (
            <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800 flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-400">
                {isAr ? 'نصف قطر البحث الجغرافي (ST_DWithin):' : 'Spatial Radius (ST_DWithin):'}
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="20"
                  max="300"
                  step="10"
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(parseInt(e.target.value))}
                  className="w-36 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                />
                <span className="font-mono font-bold text-sky-400 min-w-14 text-end">
                  {radiusKm} km
                </span>
              </div>
            </div>
          )}

          {/* SQL Editor Area */}
          <div className="relative">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1 font-mono">
              <span className="flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-sky-400" />
                SQL Query (SRID: 4326)
              </span>
              <button
                onClick={handleRunQuery}
                disabled={executing}
                className="flex items-center gap-1.5 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded text-xs transition disabled:opacity-50"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{executing ? (isAr ? 'جاري التنفيذ...' : 'Running...') : (isAr ? 'تشغيل الاستعلام' : 'Execute')}</span>
              </button>
            </div>
            <pre className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap">
              {activePreset.sql}
            </pre>
          </div>

          {/* Query Output Display */}
          {queryResult && (
            <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
                <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  {isAr ? 'اكتمل الاستعلام بنجاح' : 'Query Succeeded'}
                </span>
                <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
                  <span>Index: {queryResult.indexUsed}</span>
                  <span className="text-teal-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {queryResult.executionTimeMs}
                  </span>
                </div>
              </div>

              {/* Table of Results */}
              <div className="overflow-x-auto max-h-56">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-900 text-slate-400 font-mono">
                    <tr>
                      <th className="p-2 text-start">sensor_id</th>
                      {selectedPreset === 'radius' ? (
                        <>
                          <th className="p-2 text-center">geom (WKT)</th>
                          <th className="p-2 text-end">dist_km</th>
                        </>
                      ) : (
                        <>
                          <th className="p-2 text-center">anomaly_count</th>
                          <th className="p-2 text-end">status</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 font-mono">
                    {queryResult.results?.map((row: any, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-900/60">
                        <td className="p-2 text-start font-bold text-emerald-400">{row.sensor_id}</td>
                        {selectedPreset === 'radius' ? (
                          <>
                            <td className="p-2 text-center text-slate-300">{row.coordinates}</td>
                            <td className="p-2 text-end text-sky-400 font-bold">{row.dist_km} km</td>
                          </>
                        ) : (
                          <>
                            <td className="p-2 text-center text-rose-400 font-bold">{row.anomaly_count}</td>
                            <td className="p-2 text-end text-emerald-300">Active</td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg font-bold transition"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
