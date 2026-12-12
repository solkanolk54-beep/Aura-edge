/**
 * Aura-Edge AI: High-Speed Sensor Telemetry Simulator
 * Pushes simulated sensor streams into Redis Streams every 200ms
 */
const { createClient } = require('redis');

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const STREAM_KEY = 'aura:sensors:stream';

const SENSOR_NODES = [
  { id: 'MOTOR-UNIT-01', lat: '36.4511', lng: '6.2622' },
  { id: 'TURBINE-EAST-02', lat: '36.3650', lng: '6.6147' },
  { id: 'PETRO-PUMP-03', lat: '36.8787', lng: '6.9064' },
  { id: 'COMPRESSOR-WEST-04', lat: '36.7538', lng: '3.0588' },
  { id: 'DRILL-UNIT-05', lat: '31.6804', lng: '6.0728' }
];

async function runSimulator() {
  const redisClient = createClient({ url: REDIS_URL });

  redisClient.on('error', (err) => console.error('❌ [Simulator Redis Error]:', err.message));

  try {
    await redisClient.connect();
    console.log('🚀 [Aura Simulator]: Started pushing real-time sensor telemetry to', STREAM_KEY);

    let counter = 0;
    setInterval(async () => {
      counter++;
      const node = SENSOR_NODES[counter % SENSOR_NODES.length];

      // توليد قراءات عشوائية (بعضها عادي والبعض الآخر يتجاوز العتبة لتوليد تنبيهات)
      const isAnomaly = Math.random() > 0.8;
      const vibration = isAnomaly 
        ? (0.86 + Math.random() * 0.35).toFixed(2) 
        : (0.20 + Math.random() * 0.45).toFixed(2);
      const temperature = isAnomaly 
        ? (81.0 + Math.random() * 22.0).toFixed(1) 
        : (42.0 + Math.random() * 28.0).toFixed(1);

      try {
        await redisClient.xAdd(STREAM_KEY, '*', {
          sensor_id: node.id,
          vibration: vibration.toString(),
          temperature: temperature.toString(),
          lat: node.lat,
          lng: node.lng,
          timestamp: new Date().toISOString()
        });

        if (isAnomaly) {
          console.warn(`🚨 [SIMULATOR ANOMALY SENT]: ${node.id} | Vib: ${vibration}G | Temp: ${temperature}°C`);
        } else {
          console.log(`📡 [Sent]: ${node.id} | Vib: ${vibration}G | Temp: ${temperature}°C`);
        }
      } catch (err) {
        console.error('❌ [Simulator Error]:', err.message);
      }
    }, 200); // إرسال قراءة كل 200 ميللي ثانية لضمان رتم السرعة
  } catch (err) {
    console.error('❌ [Simulator Connection Failed]:', err.message);
  }
}

if (require.main === module) {
  runSimulator();
}

module.exports = { runSimulator };
