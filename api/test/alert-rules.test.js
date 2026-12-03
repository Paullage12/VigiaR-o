process.env.JWT_SECRET = 'test-secret-with-at-least-thirty-two-characters';

const test = require('node:test');
const assert = require('node:assert/strict');
const { classifyDifference } = require('../src/services/alert-rules');
const { allowedPreviousState } = require('../src/services/report-state-rules');
const reportsService = require('../src/services/reports.service');

test('clasifica las alertas en los límites definidos', () => {
  assert.equal(classifyDifference(0), 'roja');
  assert.equal(classifyDifference(-0.49), 'naranja');
  assert.equal(classifyDifference(-0.5), 'naranja');
  assert.equal(classifyDifference(-0.51), 'amarilla');
  assert.equal(classifyDifference(-1), 'amarilla');
  assert.equal(classifyDifference(-1.01), null);
});

test('solo acepta transiciones consecutivas en el flujo de reportes', () => {
  assert.equal(allowedPreviousState('en_atencion'), 'pendiente');
  assert.equal(allowedPreviousState('atendido'), 'en_atencion');
  assert.equal(allowedPreviousState('pendiente'), null);
});

test('rechaza un salto de estado con HTTP 422 antes de tocar la base', async () => {
  await assert.rejects(
    reportsService.changeState(1, { estado: 'pendiente', accion: 'Prueba' }, 4),
    (error) => error.statusCode === 422
  );
});
