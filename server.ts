import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: '*' }
});

app.use(express.json());

// In-memory high performance store for fast edge telemetry & spatial alerts
export interface SensorNode {
  id: string;
  name: string;
  nameAr: string;
  locationName: string;
  lat: number;
  lng: number;
  type: string;
  vibration: number;
  temperature: number;
  rpm: number;
  pressure: number;
  acousticDb: number;
  status: 'nominal' | 'warning' | 'critical';
  lastUpdated: string;
}

export interface StoredAlert {
  id: string | number;
  sensor_id: string;
  vibration: number;
  temperature: number;
  coordinates: string; // ST_AsText(location) -> POINT(lng lat)
  lat: number;
  lng: number;
  recorded_at: string;
  severity: 'warning' | 'critical';
  resolved?: boolean;
}

const SENSOR_STATIONS: SensorNode[] = [
  {
    id: 'MOTOR-UNIT-01',
    name: 'Main Motor Unit (Mila)',
    nameAr: 'وحدة المحرك الرئيسية (ميلة)',
    locationName: 'Mila - ميلة',
    lat: 36.4511,
    lng: 6.2622,
    type: 'High-Torque Induction Motor',
    vibration: 0.38,
    temperature: 54.2,
    rpm: 2980,
    pressure: 6.2,
    acousticDb: 68.4,
    status: 'nominal',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'TURBINE-EAST-02',
    name: 'Eastern Hydro Turbine (Constantine)',
    nameAr: 'توربين الضخ الشرقي (قسنطينة)',
    locationName: 'Constantine - قسنطينة',
    lat: 36.3650,
    lng: 6.6147,
    type: 'High-Flow Hydro Turbine',
    vibration: 0.44,
    temperature: 58.1,
    rpm: 1490,
    pressure: 12.4,
    acousticDb: 72.1,
    status: 'nominal',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'PETRO-PUMP-03',
    name: 'Crude Petroleum Transfer (Skikda)',
    nameAr: 'مضخة النقل البترولي (سكيكدة)',
    locationName: 'Skikda - سكيكدة',
    lat: 36.8787,
    lng: 6.9064,
    type: 'Crude Transfer Centrifugal Pump',
    vibration: 0.49,
    temperature: 63.8,
    rpm: 3200,
    pressure: 18.6,
    acousticDb: 75.3,
    status: 'nominal',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'COMPRESSOR-WEST-04',
    name: 'Rotary Gas Compressor (Algiers)',
    nameAr: 'ضاغط الغاز المركزي (الجزائر)',
    locationName: 'Algiers - الجزائر العاصمة',
    lat: 36.7538,
    lng: 3.0588,
    type: 'Rotary Screw Gas Compressor',
    vibration: 0.41,
    temperature: 61.5,
    rpm: 4200,
    pressure: 24.1,
    acousticDb: 74.0,
    status: 'nominal',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'DRILL-UNIT-05',
    name: 'Deep Borehole Rig (Hassi Messaoud)',
    nameAr: 'حفارة الإنتاج الصحراوي (حاسي مسعود)',
    locationName: 'Hassi Messaoud - حاسي مسعود',
    lat: 31.6804,
    lng: 6.0728,
    type: 'Deep Borehole Drilling Rig',
    vibration: 0.52,
    temperature: 69.4,
    rpm: 1800,
    pressure: 45.0,
    acousticDb: 81.2,
    status: 'nominal',
    lastUpdated: new Date().toISOString()
  }
];

let alertsDatabase: StoredAlert[] = [
  {
    id: 'ALT-1092',
    sensor_id: 'MOTOR-UNIT-01',
    vibration: 0.94,
    temperature: 84.2,
    coordinates: 'POINT(6.2622 36.4511)',
    lat: 36.4511,
    lng: 6.2622,
    recorded_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    severity: 'warning'
  },
  {
    id: 'ALT-1091',
    sensor_id: 'PETRO-PUMP-03',
    vibration: 1.16,
    temperature: 94.7,
    coordinates: 'POINT(6.9064 36.8787)',
    lat: 36.8787,
    lng: 6.9064,
    recorded_at: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    severity: 'critical'
  },
  {
    id: 'ALT-1090',
    sensor_id: 'DRILL-UNIT-05',
    vibration: 0.89,
    temperature: 82.1,
    coordinates: 'POINT(6.0728 31.6804)',
    lat: 31.6804,
    lng: 6.0728,
    recorded_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    severity: 'warning'
  }
];

let totalTelemetryCount = 1420;
let simulatorActive = true;
let simulatorSpeedMs = 600;

// Broadcast helper functions
export function broadcastAlert(alertData: StoredAlert) {
  io.emit('realtime-alert', alertData);
}

export function broadcastTelemetry(data: any) {
  io.emit('realtime-telemetry', data);
}

// REST API Endpoints
// مسار فائق السرعة لجلب آخر التنبيهات المكانية للـ Dashboard
app.get('/api/v1/dashboard/alerts', (req, res) => {
  const startTime = process.hrtime();
  const limit = parseInt(req.query.limit as string) || 25;
  const data = alertsDatabase.slice(0, limit);
  const diff = process.hrtime(startTime);
  const latencyMs = (diff[0] * 1000 + diff[1] / 1e6).toFixed(2);

  res.json({
    status: 'success',
    latency: `${latencyMs}ms`,
    totalProcessed: totalTelemetryCount,
    data
  });
});

app.get('/api/v1/spatial/nodes', (req, res) => {
  res.json({
    status: 'success',
    nodes: SENSOR_STATIONS,
    timestamp: new Date().toISOString()
  });
});

app.post('/api/v1/simulator/inject', (req, res) => {
  const { sensor_id = 'MOTOR-UNIT-01', vibration = 1.18, temperature = 92.5 } = req.body;
  const node = SENSOR_STATIONS.find((n) => n.id === sensor_id) || SENSOR_STATIONS[0];

  const vibVal = parseFloat(vibration);
  const tempVal = parseFloat(temperature);
  const isCritical = vibVal > 1.1 || tempVal > 90;

  node.vibration = vibVal;
  node.temperature = tempVal;
  node.status = isCritical ? 'critical' : 'warning';
  node.lastUpdated = new Date().toISOString();

  const newAlert: StoredAlert = {
    id: `ALT-${Date.now().toString().slice(-4)}`,
    sensor_id: node.id,
    vibration: vibVal,
    temperature: tempVal,
    coordinates: `POINT(${node.lng} ${node.lat})`,
    lat: node.lat,
    lng: node.lng,
    recorded_at: new Date().toISOString(),
    severity: isCritical ? 'critical' : 'warning'
  };

  alertsDatabase.unshift(newAlert);
  if (alertsDatabase.length > 50) alertsDatabase.pop();

  broadcastAlert(newAlert);

  console.log(`🚨 [INJECTION]: Injected anomaly on ${node.id} - Vib: ${vibVal}G, Temp: ${tempVal}°C`);

  res.json({
    status: 'success',
    message: 'Anomaly injected successfully and broadcast via WebSockets',
    alert: newAlert
  });
});

app.post('/api/v1/simulator/config', (req, res) => {
  const { active, speedMs } = req.body;
  if (typeof active === 'boolean') simulatorActive = active;
  if (typeof speedMs === 'number' && speedMs >= 100) simulatorSpeedMs = speedMs;

  io.emit('simulator-state', { active: simulatorActive, speedMs: simulatorSpeedMs });
  res.json({ status: 'success', simulatorActive, simulatorSpeedMs });
});

// PostGIS spatial query simulation
app.post('/api/v1/spatial/query', (req, res) => {
  const { queryType, radiusKm = 100, centerLat = 36.4511, centerLng = 6.2622 } = req.body;
  const startTime = process.hrtime();

  let results: any[] = [];
  let sqlExecuted = '';

  if (queryType === 'within_radius') {
    sqlExecuted = `SELECT sensor_id, ST_AsText(location) as geom, ST_Distance_Sphere(location, ST_SetSRID(ST_MakePoint(${centerLng}, ${centerLat}), 4326)) / 1000 AS dist_km FROM sensor_logs WHERE ST_DWithin(location::geography, ST_SetSRID(ST_MakePoint(${centerLng}, ${centerLat}), 4326)::geography, ${radiusKm * 1000}) ORDER BY dist_km ASC;`;
    
    results = SENSOR_STATIONS.map((n) => {
      // Calculate approximate distance
      const R = 6371;
      const dLat = ((n.lat - centerLat) * Math.PI) / 180;
      const dLon = ((n.lng - centerLng) * Math.PI) / 180;
      const a = Math.sin(dLat / 2) ** 2 + Math.cos((centerLat * Math.PI) / 180) * Math.cos((n.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
      const distKm = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
      return {
        sensor_id: n.id,
        name: n.nameAr,
        coordinates: `POINT(${n.lng} ${n.lat})`,
        dist_km: distKm,
        in_radius: distKm <= radiusKm
      };
    }).filter((r) => r.in_radius);
  } else {
    sqlExecuted = `SELECT sensor_id, COUNT(*) as anomaly_count, AVG(vibration) as avg_vib, MAX(temperature) as max_temp FROM sensor_logs GROUP BY sensor_id;`;
    results = SENSOR_STATIONS.map((n) => ({
      sensor_id: n.id,
      name: n.nameAr,
      anomaly_count: alertsDatabase.filter((a) => a.sensor_id === n.id).length,
      current_vibration: n.vibration,
      current_temperature: n.temperature
    }));
  }

  const diff = process.hrtime(startTime);
  const executionTimeMs = (diff[0] * 1000 + diff[1] / 1e6).toFixed(3);

  res.json({
    status: 'success',
    sqlExecuted,
    indexUsed: 'idx_sensor_logs_location (GIST)',
    executionTimeMs: `${executionTimeMs}ms`,
    count: results.length,
    results
  });
});

// Socket.io connection setup
io.on('connection', (socket) => {
  console.log(`⚡ [WebSocket]: Client connected -> ID: ${socket.id}`);
  
  socket.emit('init-state', {
    status: 'connected',
    socketId: socket.id,
    nodes: SENSOR_STATIONS,
    recentAlerts: alertsDatabase.slice(0, 15),
    totalProcessed: totalTelemetryCount,
    simulatorActive,
    simulatorSpeedMs
  });

  socket.on('client-inject-anomaly', (data) => {
    const node = SENSOR_STATIONS.find((n) => n.id === data.sensor_id) || SENSOR_STATIONS[0];
    const vib = parseFloat(data.vibration || 1.18);
    const temp = parseFloat(data.temperature || 92.5);

    node.vibration = vib;
    node.temperature = temp;
    node.status = vib > 1.1 || temp > 90 ? 'critical' : 'warning';
    node.lastUpdated = new Date().toISOString();

    const alert: StoredAlert = {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      sensor_id: node.id,
      vibration: vib,
      temperature: temp,
      coordinates: `POINT(${node.lng} ${node.lat})`,
      lat: node.lat,
      lng: node.lng,
      recorded_at: new Date().toISOString(),
      severity: node.status
    };

    alertsDatabase.unshift(alert);
    if (alertsDatabase.length > 50) alertsDatabase.pop();

    io.emit('realtime-alert', alert);
  });
});

// Real-time engine simulation loop (Redis stream equivalent running in memory)
setInterval(() => {
  if (!simulatorActive) return;

  totalTelemetryCount++;
  // Pick random station
  const stationIdx = Math.floor(Math.random() * SENSOR_STATIONS.length);
  const station = SENSOR_STATIONS[stationIdx];

  // Standard fluctuation with 12% probability of anomaly
  const triggerAnomaly = Math.random() < 0.12;
  const vib = triggerAnomaly
    ? parseFloat((0.86 + Math.random() * 0.35).toFixed(2))
    : parseFloat((0.25 + Math.random() * 0.45).toFixed(2));
  const temp = triggerAnomaly
    ? parseFloat((81.0 + Math.random() * 22.0).toFixed(1))
    : parseFloat((45.0 + Math.random() * 28.0).toFixed(1));

  station.vibration = vib;
  station.temperature = temp;
  station.rpm = Math.floor(2800 + (Math.random() * 400 - 200));
  station.pressure = parseFloat((5.5 + Math.random() * 2.5).toFixed(1));
  station.acousticDb = parseFloat((65 + Math.random() * 15).toFixed(1));
  station.lastUpdated = new Date().toISOString();

  if (vib > 0.85 || temp > 80) {
    station.status = vib > 1.1 || temp > 90 ? 'critical' : 'warning';
    const alert: StoredAlert = {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      sensor_id: station.id,
      vibration: vib,
      temperature: temp,
      coordinates: `POINT(${station.lng} ${station.lat})`,
      lat: station.lat,
      lng: station.lng,
      recorded_at: new Date().toISOString(),
      severity: station.status
    };
    alertsDatabase.unshift(alert);
    if (alertsDatabase.length > 50) alertsDatabase.pop();
    broadcastAlert(alert);
  } else {
    station.status = 'nominal';
  }

  broadcastTelemetry({
    sensor: station,
    totalCount: totalTelemetryCount,
    timestamp: new Date().toISOString()
  });
}, simulatorSpeedMs);

// Setup Vite middleware in dev or static files in production
async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`⚡ [Aura-Edge Full-Stack]: Running on port ${PORT} with WebSocket engine.`);
  });
}

startServer().catch((err) => {
  console.error('❌ [Server Launch Failed]:', err);
});
