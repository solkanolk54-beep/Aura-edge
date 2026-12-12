import React from 'react';
import { RefreshCw, Download, AlertTriangle, ShieldCheck, Radio } from 'lucide-react';
import { Language, SpatialAlertItem } from '../types/edge';

interface AlertsTableProps {
  lang: Language;
  alerts: SpatialAlertItem[];
  onRefresh: () => void;
  isRefreshing: boolean;
  filterSensorId: string;
  onFilterChange: (sensorId: string) => void;
}

export const AlertsTable: React.FC<AlertsTableProps> = ({
  lang,
  alerts,
  onRefresh,
  isRefreshing,
  filterSensorId,
  onFilterChange
}) => {
  const isAr = lang === 'ar';

  const filteredAlerts = filterSensorId === 'ALL'
    ? alerts
    : alerts.filter((a) => a.sensor_id === filterSensorId);

  const exportCsv = () => {
    const headers = 'ID,Sensor,Vibration,Temperature,Coordinates,RecordedAt\n';
    const rows = filteredAlerts
      .map(
        (a) =>
          `${a.id},${a.sensor_id},${a.vibration},${a.temperature},"${a.coordinates}",${a.recorded_at}`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aura_edge_alerts_${Date.now()}.csv`;
    link.click();
  };

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      {/* Table Header & Controls */}
      <div className="p-4 border-b border-slate-800 flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <h2 className="font-bold text-slate-200 text-sm md:text-base">
            {isAr ? 'سجل الأحداث المكانية والتنبيهات الفورية' : 'Spatial Events & Real-Time Anomaly Logs'}
          </h2>
          <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
            {filteredAlerts.length} {isAr ? 'سجل' : 'rows'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Dropdown */}
          <select
            value={filterSensorId}
            onChange={(e) => onFilterChange(e.target.value)}
            className="text-xs bg-slate-950 border border-slate-700 text-slate-300 px-2.5 py-1.5 rounded outline-none font-mono"
          >
            <option value="ALL">{isAr ? 'جميع المحطات (All)' : 'All Stations'}</option>
            <option value="MOTOR-UNIT-01">MOTOR-UNIT-01 (Mila)</option>
            <option value="TURBINE-EAST-02">TURBINE-EAST-02 (Constantine)</option>
            <option value="PETRO-PUMP-03">PETRO-PUMP-03 (Skikda)</option>
            <option value="COMPRESSOR-WEST-04">COMPRESSOR-WEST-04 (Algiers)</option>
            <option value="DRILL-UNIT-05">DRILL-UNIT-05 (Hassi Messaoud)</option>
          </select>

          {/* Export Button */}
          <button
            onClick={exportCsv}
            className="flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded transition"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isAr ? 'تصدير' : 'Export'}</span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 text-xs bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 px-3 py-1.5 rounded transition font-medium disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isAr ? 'تحديث فوري' : 'Live Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Responsive Table Container */}
      <div className="overflow-x-auto max-h-96">
        <table className="w-full text-right text-sm">
          <thead className="bg-slate-950 text-slate-400 uppercase text-xs sticky top-0 z-10 border-b border-slate-800">
            <tr>
              <th className="p-3 text-start">{isAr ? 'معرف الحساس' : 'Sensor ID'}</th>
              <th className="p-3 text-center">{isAr ? 'الاهتزاز (Vibration)' : 'Vibration (G)'}</th>
              <th className="p-3 text-center">{isAr ? 'الحرارة (°C)' : 'Temperature (°C)'}</th>
              <th className="p-3 text-center">{isAr ? 'الإحداثيات الجغرافية (PostGIS)' : 'Spatial Coordinates (WKT)'}</th>
              <th className="p-3 text-end">{isAr ? 'التوقيت اللحظي' : 'Recorded At'}</th>
            </tr>
          </thead>
          <tbody id="alerts-table-body" className="divide-y divide-slate-800 text-slate-300 font-sans">
            {filteredAlerts.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-500 text-xs">
                  {isAr ? 'لا توجد تنبيهات مسجلة حالياً - النظام يعمل بكفاءة قصوى' : 'No anomalies logged - system operating nominally.'}
                </td>
              </tr>
            ) : (
              filteredAlerts.map((row) => {
                const isAnomaly = row.vibration > 0.85 || row.temperature > 80;
                const isCritical = row.vibration > 1.1 || row.temperature > 90;

                return (
                  <tr
                    key={row.id}
                    className={`transition-all duration-300 hover:bg-slate-800/60 ${
                      row.isLivePush
                        ? 'bg-rose-950/40 border-s-4 border-l-4 border-rose-500 animate-pulse'
                        : isCritical
                        ? 'bg-rose-950/20'
                        : isAnomaly
                        ? 'bg-amber-950/20'
                        : ''
                    }`}
                  >
                    {/* Sensor ID */}
                    <td className="p-3 text-start">
                      <div className="flex items-center gap-2">
                        {row.isLivePush ? (
                          <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-rose-500 text-slate-950 font-black animate-pulse">
                            <Radio className="w-2.5 h-2.5" />
                            WS Live
                          </span>
                        ) : null}
                        <span className="font-mono text-xs font-bold text-emerald-400">
                          {row.sensor_id}
                        </span>
                      </div>
                    </td>

                    {/* Vibration */}
                    <td className="p-3 text-center">
                      <span
                        className={`font-mono font-bold text-xs ${
                          row.vibration > 0.85 ? 'text-rose-400 font-black' : 'text-slate-300'
                        }`}
                      >
                        {row.vibration.toFixed(2)} G
                      </span>
                    </td>

                    {/* Temperature */}
                    <td className="p-3 text-center">
                      <span
                        className={`font-mono font-bold text-xs ${
                          row.temperature > 80 ? 'text-rose-400 font-black' : 'text-slate-300'
                        }`}
                      >
                        {row.temperature.toFixed(1)}°C
                      </span>
                    </td>

                    {/* Coordinates */}
                    <td className="p-3 text-center">
                      <span className="font-mono text-xs text-sky-400/90 bg-slate-950/70 px-2 py-0.5 rounded border border-slate-800">
                        {row.coordinates}
                      </span>
                    </td>

                    {/* Recorded At */}
                    <td className="p-3 text-end text-xs text-slate-400 font-mono">
                      {row.isLivePush ? (
                        <span className="text-rose-300 font-bold">
                          {isAr ? 'الآن (لحظي)' : 'Just Now'}
                        </span>
                      ) : (
                        new Date(row.recorded_at).toLocaleTimeString()
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
