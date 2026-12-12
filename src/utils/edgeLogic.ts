/**
 * Aura-Edge AI: Core edge detection and spatial logic
 */

export interface TelemetryReading {
  sensor_id: string;
  vibration: number; // in G (g-force)
  temperature: number; // in °C
  rpm?: number;
  pressure?: number; // in bar
  acoustic_db?: number; // in dB
  lat: number;
  lng: number;
  timestamp: string;
}

export interface AnomalyDetectionResult {
  isAnomaly: boolean;
  severity: 'nominal' | 'warning' | 'critical';
  reason?: string;
  vibrationExceeded: boolean;
  tempExceeded: boolean;
}

export interface SpatialAlert {
  id: string | number;
  sensor_id: string;
  sensor_name?: string;
  vibration: number;
  temperature: number;
  coordinates: string; // e.g. "POINT(6.2622 36.4511)"
  lat: number;
  lng: number;
  severity: 'nominal' | 'warning' | 'critical';
  recorded_at: string;
  action_triggered: string;
  acknowledged?: boolean;
}

/**
 * Edge AI decision rule: Vibration > 0.85 G or Temperature > 80 °C triggers instant anomaly alert
 */
export function detectAnomaly(vibration: number, temperature: number): AnomalyDetectionResult {
  const vibThreshold = 0.85;
  const tempThreshold = 80;

  const vibrationExceeded = vibration > vibThreshold;
  const tempExceeded = temperature > tempThreshold;

  if (vibration > 1.1 || temperature > 90) {
    return {
      isAnomaly: true,
      severity: 'critical',
      reason: vibrationExceeded && tempExceeded 
        ? `Critical compound anomaly: Vib ${vibration.toFixed(2)}G > 0.85G & Temp ${temperature.toFixed(1)}°C > 80°C`
        : vibrationExceeded 
          ? `Extreme mechanical vibration: ${vibration.toFixed(2)}G (Threshold 0.85G)`
          : `Dangerous overheating: ${temperature.toFixed(1)}°C (Threshold 80°C)`,
      vibrationExceeded,
      tempExceeded
    };
  }

  if (vibrationExceeded || tempExceeded) {
    return {
      isAnomaly: true,
      severity: 'warning',
      reason: vibrationExceeded && tempExceeded
        ? `Dual threshold alert: Vib ${vibration.toFixed(2)}G & Temp ${temperature.toFixed(1)}°C`
        : vibrationExceeded 
          ? `High mechanical vibration: ${vibration.toFixed(2)}G`
          : `Elevated thermal level: ${temperature.toFixed(1)}°C`,
      vibrationExceeded,
      tempExceeded
    };
  }

  return {
    isAnomaly: false,
    severity: 'nominal',
    vibrationExceeded: false,
    tempExceeded: false
  };
}

/**
 * Format longitude & latitude as PostGIS WKT geometry POINT(lng lat)
 * Notice: Standard WKT / PostGIS SRID 4326 uses Longitude (X) then Latitude (Y)
 */
export function formatPostGisPoint(lng: number, lat: number): string {
  return `POINT(${lng.toFixed(4)} ${lat.toFixed(4)})`;
}

/**
 * Parse WKT POINT string into [lng, lat]
 */
export function parsePostGisPoint(pointStr: string): { lng: number; lat: number } | null {
  const match = pointStr.match(/POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i);
  if (!match) return null;
  return {
    lng: parseFloat(match[1]),
    lat: parseFloat(match[2])
  };
}

/**
 * Haversine formula calculation in kilometers, simulating PostGIS ST_Distance_Sphere(geom1, geom2)
 */
export function calculateSpatialDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

/**
 * Standard edge nodes with industrial / surveillance field metadata
 */
export const SENSOR_NODES = [
  {
    id: 'MOTOR-UNIT-01',
    name: 'وحدة المحرك الرئيسية (Mila Station)',
    locationName: 'Mila - ميلة',
    lat: 36.4511,
    lng: 6.2622,
    type: 'Turbine / Pump Unit',
    baselineVib: 0.35,
    baselineTemp: 52.0
  },
  {
    id: 'TURBINE-EAST-02',
    name: 'توربين الضخ الشرقي (Constantine)',
    locationName: 'Constantine - قسنطينة',
    lat: 36.3650,
    lng: 6.6147,
    type: 'High-Flow Hydro Turbine',
    baselineVib: 0.42,
    baselineTemp: 58.5
  },
  {
    id: 'PETRO-PUMP-03',
    name: 'مضخة النقل البترولي (Skikda Refinery)',
    locationName: 'Skikda - سكيكدة',
    lat: 36.8787,
    lng: 6.9064,
    type: 'Crude Transfer Pump',
    baselineVib: 0.38,
    baselineTemp: 64.0
  },
  {
    id: 'COMPRESSOR-WEST-04',
    name: 'ضاغط الغاز المركزي (Algiers Hub)',
    locationName: 'Algiers - الجزائر العاصمة',
    lat: 36.7538,
    lng: 3.0588,
    type: 'Rotary Gas Compressor',
    baselineVib: 0.45,
    baselineTemp: 61.2
  },
  {
    id: 'DRILL-UNIT-05',
    name: 'حفارة الإنتاج الصحراوي (Hassi Messaoud)',
    locationName: 'Hassi Messaoud - حاسي مسعود',
    lat: 31.6804,
    lng: 6.0728,
    type: 'Deep Borehole Rig',
    baselineVib: 0.50,
    baselineTemp: 71.0
  }
];
