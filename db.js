/**
 * Aura-Edge AI: Database Layer for PostGIS Anomaly Logging
 */
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://aura_admin:aura_secure_password@spatial-db:5432/aura_edge_db'
});

async function logSpatialAnomaly(sensorId, vibration, temp, lat, lng) {
  const query = `
    INSERT INTO sensor_logs (sensor_id, vibration, temperature, location, recorded_at) 
    VALUES ($1, $2, $3, ST_SetSRID(ST_MakePoint($4, $5), 4326), NOW())
    RETURNING id, sensor_id, vibration, temperature, ST_AsText(location) as coordinates, recorded_at;
  `;
  try {
    const res = await pool.query(query, [sensorId, vibration, temp, lng, lat]);
    console.log(`📍 [PostGIS]: Spatial anomaly logged successfully for sensor ${sensorId} at (${lat}, ${lng})`);
    return res.rows[0];
  } catch (err) {
    console.error('❌ [DB Error]: Failed to log spatial data', err.message);
    return null;
  }
}

async function getRecentAlerts(limit = 20) {
  const query = `
    SELECT 
      id,
      sensor_id, 
      vibration, 
      temperature, 
      ST_AsText(location) as coordinates, 
      recorded_at 
    FROM sensor_logs 
    ORDER BY recorded_at DESC 
    LIMIT $1;
  `;
  try {
    const res = await pool.query(query, [limit]);
    return res.rows;
  } catch (err) {
    console.error('❌ [DB Error]: Failed to query alerts', err.message);
    return [];
  }
}

module.exports = { pool, logSpatialAnomaly, getRecentAlerts };
