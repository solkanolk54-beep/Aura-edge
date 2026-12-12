export type Language = 'ar' | 'en';

export interface SensorStation {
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

export interface SpatialAlertItem {
  id: string | number;
  sensor_id: string;
  vibration: number;
  temperature: number;
  coordinates: string; // POINT(lng lat)
  lat: number;
  lng: number;
  recorded_at: string;
  severity: 'warning' | 'critical' | 'nominal';
  isLivePush?: boolean;
}

export interface EngineStats {
  status: string;
  processedCount: number;
  alertsCount: number;
  avgLatencyMs: number;
  wsConnected: boolean;
  socketId: string;
  simulatorActive: boolean;
  simulatorSpeedMs: number;
}
