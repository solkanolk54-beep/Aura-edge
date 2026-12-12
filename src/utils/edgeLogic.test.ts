import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectAnomaly,
  formatPostGisPoint,
  parsePostGisPoint,
  calculateSpatialDistance,
  SENSOR_NODES
} from './edgeLogic';

test('detectAnomaly returns nominal for values within safe operational thresholds', () => {
  const result = detectAnomaly(0.45, 62.0);
  assert.equal(result.isAnomaly, false);
  assert.equal(result.severity, 'nominal');
  assert.equal(result.vibrationExceeded, false);
  assert.equal(result.tempExceeded, false);
});

test('detectAnomaly detects vibration threshold breach (> 0.85 G)', () => {
  const result = detectAnomaly(0.88, 65.0);
  assert.equal(result.isAnomaly, true);
  assert.equal(result.vibrationExceeded, true);
  assert.equal(result.tempExceeded, false);
});

test('detectAnomaly detects thermal threshold breach (> 80 °C)', () => {
  const result = detectAnomaly(0.50, 84.5);
  assert.equal(result.isAnomaly, true);
  assert.equal(result.tempExceeded, true);
  assert.equal(result.vibrationExceeded, false);
});

test('detectAnomaly triggers critical severity for extreme readings (> 1.1 G or > 90 °C)', () => {
  const result = detectAnomaly(1.18, 92.5);
  assert.equal(result.isAnomaly, true);
  assert.equal(result.severity, 'critical');
  assert.equal(result.vibrationExceeded, true);
  assert.equal(result.tempExceeded, true);
});

test('formatPostGisPoint creates valid WKT POINT geometry with longitude first', () => {
  const pointWkt = formatPostGisPoint(6.2622, 36.4511);
  assert.equal(pointWkt, 'POINT(6.2622 36.4511)');

  const parsed = parsePostGisPoint(pointWkt);
  assert.ok(parsed);
  assert.equal(parsed?.lng, 6.2622);
  assert.equal(parsed?.lat, 36.4511);
});

test('calculateSpatialDistance accurately computes distance between Algerian coordinates', () => {
  // Mila (36.4511, 6.2622) to Constantine (36.3650, 6.6147) is approximately 33km
  const distance = calculateSpatialDistance(36.4511, 6.2622, 36.3650, 6.6147);
  assert.ok(distance > 30 && distance < 40, `Expected ~33km, got ${distance}km`);
});

test('SENSOR_NODES contains standard industrial telemetry stations', () => {
  assert.ok(SENSOR_NODES.length >= 5);
  const mila = SENSOR_NODES.find((s) => s.id === 'MOTOR-UNIT-01');
  assert.ok(mila);
  assert.equal(mila?.lat, 36.4511);
  assert.equal(mila?.lng, 6.2622);
});
