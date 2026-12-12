import React, { useState } from 'react';
import { X, Layers, Server, Database, Cpu, Radio, Shield, Terminal, Copy, Check } from 'lucide-react';
import { Language } from '../types/edge';

interface ArchitectureModalProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({ lang, isOpen, onClose }) => {
  const isAr = lang === 'ar';
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(key);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const dockerComposeSnippet = `version: '3.8'
services:
  redis-edge:
    image: redis:alpine
    container_name: aura_redis_edge
    ports: ["6379:6379"]
    command: redis-server --save "" --appendonly no

  edge-engine:
    build: .
    container_name: aura_edge_engine
    environment:
      - REDIS_HOST=redis-edge
      - DB_HOST=spatial-db
    ports: ["3000:3000"]

  spatial-db:
    image: postgis/postgis:15-3.3-alpine
    container_name: aura_spatial_db
    environment:
      - POSTGRES_USER=aura_admin
      - POSTGRES_PASSWORD=aura_secure_password
      - POSTGRES_DB=aura_edge_db
    ports: ["5432:5432"]
    volumes: [pgdata:/var/lib/postgresql/data]`;

  const edgeEngineSnippet = `// Edge Decision Logic in Sub-Milliseconds
if (vibration > 0.85 || temperature > 80) {
  // 1. PostGIS Spatial Logging
  await logSpatialAnomaly(sensorId, vibration, temperature, lat, lng);
  // 2. Instant WebSocket Broadcast
  io.emit('realtime-alert', { sensor_id, vibration, temperature, coordinates, recorded_at: new Date() });
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="p-4 md:p-6 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900/95 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-slate-100">
                {isAr ? 'هندسة منصة Aura-Edge AI المتكاملة' : 'Aura-Edge AI System Architecture'}
              </h2>
              <p className="text-xs text-slate-400">
                {isAr ? 'مخطط التدفق اللحظي، قواعد البيانات المكانية وتوزيع الخدمات' : 'Real-time event loop, spatial database pipeline & container topology'}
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

        {/* Modal Body */}
        <div className="p-4 md:p-6 space-y-6 text-sm text-slate-300 font-sans">
          {/* Architecture Pipeline Flow Diagram */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
              {isAr ? 'مسار تدفق البيانات اللحظي (Sub-Millisecond Pipeline)' : 'Data Ingestion & Decision Pipeline'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 relative">
              {/* Step 1 */}
              <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex flex-col items-center text-center">
                <div className="p-2 rounded-full bg-cyan-500/10 text-cyan-400 mb-2">
                  <Cpu className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-slate-200 mb-1">{isAr ? 'حساسات الحافة' : 'Field Sensors'}</h4>
                <p className="text-[11px] text-slate-400">
                  {isAr ? 'اهتزاز، حرارة، سرعة، إحداثيات GPS' : 'Vib, Temp, RPM, Pressure, GPS'}
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex flex-col items-center text-center">
                <div className="p-2 rounded-full bg-red-500/10 text-red-400 mb-2">
                  <Server className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-slate-200 mb-1">Redis Streams</h4>
                <p className="text-[11px] text-slate-400">
                  {isAr ? 'تدفقات الذاكرة الفورية بدون تأخير XREADGROUP' : 'Zero-latency memory stream via XREADGROUP'}
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-slate-900 p-3.5 rounded-lg border border-rose-500/30 flex flex-col items-center text-center bg-rose-950/10">
                <div className="p-2 rounded-full bg-rose-500/10 text-rose-400 mb-2">
                  <Shield className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-rose-300 mb-1">{isAr ? 'محرك القرار Edge AI' : 'Edge Decision'}</h4>
                <p className="text-[11px] text-slate-400">
                  {isAr ? 'تحليل فوري: Vib > 0.85G | Temp > 80°C' : 'Inference: Vib > 0.85G | Temp > 80°C'}
                </p>
              </div>

              {/* Step 4 */}
              <div className="bg-slate-900 p-3.5 rounded-lg border border-emerald-500/30 flex flex-col items-center text-center">
                <div className="p-2 rounded-full bg-emerald-500/10 text-emerald-400 mb-2">
                  <Database className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-emerald-300 mb-1">PostGIS & WebSockets</h4>
                <p className="text-[11px] text-slate-400">
                  {isAr ? 'تسجيل مكاني ST_MakePoint وبث حي فوري' : 'ST_MakePoint 4326 + Instant WS push'}
                </p>
              </div>
            </div>
          </div>

          {/* Docker Stack Specification */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {isAr ? 'ملف توزيع الخدمات (docker-compose.yml)' : 'Docker Stack Deployment (docker-compose.yml)'}
              </h3>
              <button
                onClick={() => copyToClipboard(dockerComposeSnippet, 'docker')}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-emerald-400 font-mono transition"
              >
                {copiedCode === 'docker' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode === 'docker' ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
            <pre className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-emerald-400/90 overflow-x-auto">
              {dockerComposeSnippet}
            </pre>
          </div>

          {/* Edge Logic Code Snippet */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {isAr ? 'كود محرك القرار اللحظي (Edge Inference Engine)' : 'Edge Inference & Broadcast Logic'}
              </h3>
              <button
                onClick={() => copyToClipboard(edgeEngineSnippet, 'logic')}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-emerald-400 font-mono transition"
              >
                {copiedCode === 'logic' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode === 'logic' ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
            <pre className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-sky-300 overflow-x-auto">
              {edgeEngineSnippet}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg font-bold transition"
          >
            {isAr ? 'إغلاق النافذة' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
