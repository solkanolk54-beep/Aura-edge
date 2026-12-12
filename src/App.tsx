import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Language, SensorStation, SpatialAlertItem, EngineStats } from './types/edge';
import { Header } from './components/Header';
import { KpiMetrics } from './components/KpiMetrics';
import { LiveWaveform } from './components/LiveWaveform';
import { TelemetryGauges } from './components/TelemetryGauges';
import { SpatialMapView } from './components/SpatialMapView';
import { AlertsTable } from './components/AlertsTable';
import { SimulatorControls } from './components/SimulatorControls';
import { ArchitectureModal } from './components/ArchitectureModal';
import { PostGisQueryConsole } from './components/PostGisQueryConsole';
import { SENSOR_NODES } from './utils/edgeLogic';

const INITIAL_STATIONS: SensorStation[] = SENSOR_NODES.map((node) => ({
  id: node.id,
  name: node.name,
  nameAr: node.name,
  locationName: node.locationName,
  lat: node.lat,
  lng: node.lng,
  type: node.type,
  vibration: node.baselineVib,
  temperature: node.baselineTemp,
  rpm: 2980,
  pressure: 6.2,
  acousticDb: 68.4,
  status: 'nominal',
  lastUpdated: new Date().toISOString()
}));

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [stations, setStations] = useState<SensorStation[]>(INITIAL_STATIONS);
  const [selectedStationId, setSelectedStationId] = useState<string>('MOTOR-UNIT-01');
  const [alerts, setAlerts] = useState<SpatialAlertItem[]>([]);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [filterSensorId, setFilterSensorId] = useState<string>('ALL');

  const [stats, setStats] = useState<EngineStats>({
    status: 'peak_speed',
    processedCount: 1420,
    alertsCount: 3,
    avgLatencyMs: 0.4,
    wsConnected: false,
    socketId: '',
    simulatorActive: true,
    simulatorSpeedMs: 600
  });

  const [showArchitecture, setShowArchitecture] = useState<boolean>(false);
  const [showSqlConsole, setShowSqlConsole] = useState<boolean>(false);

  const socketRef = useRef<Socket | null>(null);

  // Play subtle warning audio chime on critical anomaly injection
  const playAlertChime = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    } catch {
      // AudioContext muted/unsupported
    }
  };

  // Fetch alerts directly from API as requested
  const fetchAlerts = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch('/api/v1/dashboard/alerts');
      const result = await response.json();
      if (result.status === 'success' && Array.isArray(result.data)) {
        setAlerts((prev) => {
          // Merge preserving isLivePush for brand new entries
          const existingIds = new Set(prev.map((p) => p.id));
          const newFetched = result.data.map((item: any) => ({
            id: item.id || `ALT-${Math.random()}`,
            sensor_id: item.sensor_id,
            vibration: parseFloat(item.vibration),
            temperature: parseFloat(item.temperature),
            coordinates: item.coordinates || `POINT(${item.lng || 6.2622} ${item.lat || 36.4511})`,
            lat: item.lat || 36.4511,
            lng: item.lng || 6.2622,
            recorded_at: item.recorded_at,
            severity: item.vibration > 1.1 || item.temperature > 90 ? 'critical' : item.vibration > 0.85 || item.temperature > 80 ? 'warning' : 'nominal',
            isLivePush: existingIds.has(item.id) ? false : false
          }));
          return newFetched;
        });

        if (result.totalProcessed) {
          setStats((s) => ({ ...s, processedCount: result.totalProcessed }));
        }
      }
    } catch (err) {
      console.error('فشل في جلب البيانات:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Setup WebSockets Connection
  useEffect(() => {
    // Connect to current origin Socket.io server
    const socket = io({
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('⚡ [WebSocket]: Connected to Aura Edge Engine -> ID:', socket.id);
      setStats((s) => ({
        ...s,
        wsConnected: true,
        socketId: socket.id || ''
      }));
    });

    socket.on('disconnect', () => {
      setStats((s) => ({ ...s, wsConnected: false }));
    });

    // Initial state push from server
    socket.on('init-state', (data: any) => {
      if (data.nodes) {
        setStations(data.nodes);
      }
      if (data.recentAlerts) {
        setAlerts(data.recentAlerts);
        setStats((s) => ({
          ...s,
          alertsCount: data.recentAlerts.length,
          processedCount: data.totalProcessed || s.processedCount
        }));
      }
    });

    // Real-time telemetry tick
    socket.on('realtime-telemetry', (payload: any) => {
      if (payload.sensor) {
        setStations((prev) =>
          prev.map((st) => (st.id === payload.sensor.id ? { ...st, ...payload.sensor } : st))
        );
      }
      if (payload.totalCount) {
        setStats((s) => ({ ...s, processedCount: payload.totalCount }));
      }
    });

    // Real-time Anomaly Push
    socket.on('realtime-alert', (alertData: any) => {
      console.log('🚨 تنبيه لحظي جديد وصل:', alertData);
      playAlertChime();

      const newAlert: SpatialAlertItem = {
        id: alertData.id || `LIVE-${Date.now()}`,
        sensor_id: alertData.sensor_id,
        vibration: parseFloat(alertData.vibration),
        temperature: parseFloat(alertData.temperature),
        coordinates: alertData.coordinates || 'موقع حي (Edge Node)',
        lat: alertData.lat || 36.4511,
        lng: alertData.lng || 6.2622,
        recorded_at: alertData.recorded_at || new Date().toISOString(),
        severity: alertData.vibration > 1.1 || alertData.temperature > 90 ? 'critical' : 'warning',
        isLivePush: true
      };

      setAlerts((prev) => [newAlert, ...prev.slice(0, 49)]);
      setStats((s) => ({
        ...s,
        alertsCount: s.alertsCount + 1
      }));

      // Update station status to match
      setStations((prev) =>
        prev.map((st) =>
          st.id === alertData.sensor_id
            ? {
                ...st,
                vibration: alertData.vibration,
                temperature: alertData.temperature,
                status: newAlert.severity as any,
                lastUpdated: new Date().toISOString()
              }
            : st
        )
      );
    });

    // Fetch initial data
    fetchAlerts();

    return () => {
      socket.disconnect();
    };
  }, []);

  // Update HTML document direction and language
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const activeStation = stations.find((s) => s.id === selectedStationId) || stations[0];

  // Actions
  const handleQuickInject = () => {
    if (socketRef.current) {
      socketRef.current.emit('client-inject-anomaly', {
        sensor_id: selectedStationId,
        vibration: 1.18,
        temperature: 92.5
      });
    }
  };

  const handleInjectAnomaly = async (sensorId: string, vib: number, temp: number) => {
    if (socketRef.current) {
      socketRef.current.emit('client-inject-anomaly', {
        sensor_id: sensorId,
        vibration: vib,
        temperature: temp
      });
    } else {
      await fetch('/api/v1/simulator/inject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sensor_id: sensorId, vibration: vib, temperature: temp })
      });
    }
  };

  const handleToggleSimulator = async () => {
    const nextState = !stats.simulatorActive;
    setStats((s) => ({ ...s, simulatorActive: nextState }));
    await fetch('/api/v1/simulator/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: nextState })
    });
  };

  const handleChangeSpeed = async (speedMs: number) => {
    setStats((s) => ({ ...s, simulatorSpeedMs: speedMs }));
    await fetch('/api/v1/simulator/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ speedMs })
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navigation & Status Bar */}
      <Header
        lang={lang}
        onToggleLang={() => setLang(lang === 'ar' ? 'en' : 'ar')}
        stats={stats}
        onOpenArchitecture={() => setShowArchitecture(true)}
        onOpenSqlConsole={() => setShowSqlConsole(true)}
        onQuickInject={handleQuickInject}
      />

      {/* Main Dashboard Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        {/* Row 1: KPI Metrics Cards */}
        <KpiMetrics lang={lang} stats={stats} />

        {/* Row 2: Live Telemetry Gauges & Oscilloscope */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LiveWaveform lang={lang} activeStation={activeStation} />
          <TelemetryGauges lang={lang} station={activeStation} />
        </div>

        {/* Row 3: Geospatial PostGIS Map & Telemetry Pipeline Controller */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SpatialMapView
              lang={lang}
              stations={stations}
              selectedStationId={selectedStationId}
              onSelectStation={(st) => setSelectedStationId(st.id)}
            />
          </div>
          <div className="lg:col-span-1">
            <SimulatorControls
              lang={lang}
              stations={stations}
              selectedStationId={selectedStationId}
              onSelectStationId={setSelectedStationId}
              isActive={stats.simulatorActive}
              onToggleActive={handleToggleSimulator}
              speedMs={stats.simulatorSpeedMs}
              onChangeSpeed={handleChangeSpeed}
              onInjectAnomaly={handleInjectAnomaly}
            />
          </div>
        </div>

        {/* Row 4: Spatial Anomaly & Alert Log Table */}
        <AlertsTable
          lang={lang}
          alerts={alerts}
          onRefresh={fetchAlerts}
          isRefreshing={isRefreshing}
          filterSensorId={filterSensorId}
          onFilterChange={setFilterSensorId}
        />
      </main>

      {/* Modals */}
      <ArchitectureModal
        lang={lang}
        isOpen={showArchitecture}
        onClose={() => setShowArchitecture(false)}
      />

      <PostGisQueryConsole
        lang={lang}
        isOpen={showSqlConsole}
        onClose={() => setShowSqlConsole(false)}
      />

      {/* Global Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/90 py-4 px-6 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>⚡ AURA-EDGE AI PLATFORM • ZERO LATENCY MODE</span>
          <span>PostGIS 15 + Redis Streams + Socket.io Engine</span>
        </div>
      </footer>
    </div>
  );
}
