import React, { useState } from 'react';
import { MapPin, Navigation, Crosshair, Compass, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Language, SensorStation } from '../types/edge';
import { calculateSpatialDistance } from '../utils/edgeLogic';

interface SpatialMapViewProps {
  lang: Language;
  stations: SensorStation[];
  selectedStationId: string;
  onSelectStation: (station: SensorStation) => void;
}

export const SpatialMapView: React.FC<SpatialMapViewProps> = ({
  lang,
  stations,
  selectedStationId,
  onSelectStation
}) => {
  const isAr = lang === 'ar';
  const [hoveredStation, setHoveredStation] = useState<SensorStation | null>(null);
  const [distanceTargetId, setDistanceTargetId] = useState<string>('TURBINE-EAST-02');

  const selectedStation = stations.find((s) => s.id === selectedStationId) || stations[0];
  const targetStation = stations.find((s) => s.id === distanceTargetId) || stations[1];

  const distanceKm = calculateSpatialDistance(
    selectedStation.lat,
    selectedStation.lng,
    targetStation.lat,
    targetStation.lng
  );

  // Coordinate projection helper: Algerian bounding box
  // Lat: 30.5 to 37.5 | Lng: 2.0 to 8.5
  const projectToMap = (lat: number, lng: number) => {
    const minLat = 31.0;
    const maxLat = 37.3;
    const minLng = 2.5;
    const maxLng = 7.5;

    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = (1 - (lat - minLat) / (maxLat - minLat)) * 100;

    return {
      x: Math.max(8, Math.min(92, x)),
      y: Math.max(10, Math.min(90, y))
    };
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl p-4 flex flex-col justify-between">
      {/* Map Header */}
      <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-800/80 mb-3 gap-2">
        <div className="flex items-center gap-2">
          <Navigation className="w-4 h-4 text-emerald-400" />
          <h2 className="font-bold text-sm text-slate-200">
            {isAr ? 'الخريطة المكانية لمنظومة PostGIS (Spatial GIS)' : 'PostGIS Spatial Telemetry Map'}
          </h2>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300">
            SRID 4326 (WGS 84)
          </span>
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-1 font-mono">
          <Compass className="w-3.5 h-3.5 text-teal-400" />
          <span>ST_AsText: POINT({selectedStation.lng} {selectedStation.lat})</span>
        </div>
      </div>

      {/* Interactive Map Canvas Area */}
      <div className="relative w-full h-64 bg-[#050811] rounded-xl border border-slate-800/90 overflow-hidden flex items-center justify-center">
        {/* Subtle geospatial grid lines */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #38bdf8 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        />

        {/* Circular Radar Sweep */}
        <div className="absolute w-72 h-72 rounded-full border border-teal-500/20 pointer-events-none flex items-center justify-center">
          <div className="w-48 h-48 rounded-full border border-teal-500/15" />
          <div className="w-24 h-24 rounded-full border border-teal-500/20" />
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-teal-500/10 via-transparent to-transparent animate-spin" style={{ animationDuration: '6s' }} />
        </div>

        {/* Territory Outlines / Regions (Algerian Northeast Belt) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-25">
          <path
            d="M 50 20 Q 180 30, 320 25 T 580 40 L 590 180 Q 420 220, 200 240 Z"
            fill="none"
            stroke="#0ea5e9"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        </svg>

        {/* Geodesic Line between Selected Station and Target Station */}
        {(() => {
          const p1 = projectToMap(selectedStation.lat, selectedStation.lng);
          const p2 = projectToMap(targetStation.lat, targetStation.lng);
          return (
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <line
                x1={`${p1.x}%`}
                y1={`${p1.y}%`}
                x2={`${p2.x}%`}
                y2={`${p2.y}%`}
                stroke="#10b981"
                strokeWidth="2"
                strokeDasharray="6 4"
                className="opacity-70 animate-pulse"
              />
            </svg>
          );
        })()}

        {/* Station Markers */}
        {stations.map((station) => {
          const { x, y } = projectToMap(station.lat, station.lng);
          const isSelected = station.id === selectedStationId;
          const isAnomaly = station.vibration > 0.85 || station.temperature > 80;

          return (
            <div
              key={station.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-20"
              style={{ left: `${x}%`, top: `${y}%` }}
              onClick={() => onSelectStation(station)}
              onMouseEnter={() => setHoveredStation(station)}
              onMouseLeave={() => setHoveredStation(null)}
            >
              {/* Outer Pulse Rings for Anomalies */}
              {isAnomaly && (
                <div className="absolute -inset-2 rounded-full bg-rose-500/40 animate-ping pointer-events-none" />
              )}

              {/* Marker Icon */}
              <div
                className={`relative flex items-center justify-center rounded-full transition-all duration-200 ${
                  isSelected
                    ? 'w-8 h-8 bg-emerald-500 text-slate-950 ring-4 ring-emerald-500/30 font-bold shadow-lg shadow-emerald-500/40 scale-110'
                    : isAnomaly
                    ? 'w-7 h-7 bg-rose-600 text-white ring-2 ring-rose-400 font-bold shadow-lg shadow-rose-600/40'
                    : 'w-6 h-6 bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-600'
                }`}
              >
                {isAnomaly ? (
                  <ShieldAlert className="w-4 h-4 text-white" />
                ) : (
                  <MapPin className="w-3.5 h-3.5" />
                )}
              </div>

              {/* Tooltip Label */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center pointer-events-none z-30">
                <div className="px-2.5 py-1.5 bg-slate-950/95 border border-slate-700 text-slate-200 rounded-md shadow-2xl text-[11px] whitespace-nowrap">
                  <p className="font-bold text-emerald-400">{isAr ? station.nameAr : station.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Vib: {station.vibration.toFixed(2)}G | Temp: {station.temperature.toFixed(1)}°C
                  </p>
                </div>
                <div className="w-2 h-2 bg-slate-950 border-r border-b border-slate-700 rotate-45 -mt-1" />
              </div>
            </div>
          );
        })}

        {/* Map Legend Overlay */}
        <div className="absolute bottom-2 left-2 bg-slate-950/85 backdrop-blur-sm border border-slate-800/80 px-2.5 py-1.5 rounded-lg text-[10px] flex items-center gap-3 text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{isAr ? 'حالة مثالية' : 'Nominal'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span>{isAr ? 'خطر مكاني' : 'Anomaly'}</span>
          </div>
        </div>
      </div>

      {/* PostGIS ST_Distance Calculation Bar */}
      <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-400">
            {isAr ? 'حساب المسافة المكانية ST_Distance_Sphere:' : 'PostGIS ST_Distance_Sphere:'}
          </span>
          <select
            value={distanceTargetId}
            onChange={(e) => setDistanceTargetId(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs rounded px-2 py-1 outline-none font-sans"
          >
            {stations
              .filter((s) => s.id !== selectedStationId)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {isAr ? s.nameAr : s.name}
                </option>
              ))}
          </select>
        </div>

        <div className="font-mono bg-emerald-950/50 border border-emerald-500/40 px-3 py-1 rounded text-emerald-300 font-bold flex items-center gap-1.5">
          <span>{distanceKm} km</span>
          <span className="text-[10px] text-slate-400 font-sans font-normal">
            ({selectedStation.locationName} → {targetStation.locationName})
          </span>
        </div>
      </div>
    </div>
  );
};
