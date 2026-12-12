-- ==============================================================================
-- Aura-Edge AI: Spatial Database Schema (PostgreSQL + PostGIS 15)
-- ==============================================================================

-- تفعيل إضافة PostGIS إن لم تكن مفعلة
CREATE EXTENSION IF NOT EXISTS postgis;

-- جدول سجلات الحساسات والأعطال المكانية
CREATE TABLE IF NOT EXISTS sensor_logs (
    id SERIAL PRIMARY KEY,
    sensor_id VARCHAR(50) NOT NULL,
    vibration REAL NOT NULL,
    temperature REAL NOT NULL,
    location GEOMETRY(Point, 4326),
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- إنشاء فهرس مكاني (Spatial Index) لضمان سرعة فائقة جداً في الاستعلامات الجغرافية
CREATE INDEX IF NOT EXISTS idx_sensor_logs_location ON sensor_logs USING GIST (location);
CREATE INDEX IF NOT EXISTS idx_sensor_logs_time ON sensor_logs (recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_sensor_logs_sensor ON sensor_logs (sensor_id);

-- بيانات أولية للبدء (Seed Data)
INSERT INTO sensor_logs (sensor_id, vibration, temperature, location, recorded_at)
VALUES 
  ('MOTOR-UNIT-01', 0.94, 84.2, ST_SetSRID(ST_MakePoint(6.2622, 36.4511), 4326), NOW() - INTERVAL '3 minutes'),
  ('TURBINE-EAST-02', 0.88, 79.5, ST_SetSRID(ST_MakePoint(6.6147, 36.3650), 4326), NOW() - INTERVAL '6 minutes'),
  ('PETRO-PUMP-03', 1.15, 93.4, ST_SetSRID(ST_MakePoint(6.9064, 36.8787), 4326), NOW() - INTERVAL '11 minutes'),
  ('COMPRESSOR-WEST-04', 0.89, 81.0, ST_SetSRID(ST_MakePoint(3.0588, 36.7538), 4326), NOW() - INTERVAL '15 minutes'),
  ('DRILL-UNIT-05', 1.02, 88.7, ST_SetSRID(ST_MakePoint(6.0728, 31.6804), 4326), NOW() - INTERVAL '22 minutes');
