import test from 'node:test';
import assert from 'node:assert/strict';
import { formatReport } from '../report.mjs';

const empty = { camera: 0, elapsedMs: 0, switches: 0, viewMs: [0, 0, 0, 0] };

test('an immediate exit and a quiet grid shift have different endings', () => {
  assert.match(formatReport(empty), /Вы успели только сесть/);
  assert.match(formatReport({ ...empty, elapsedMs: 5000 }), /Вы следили за всеми сразу/);
});

test('the guard watches back', () => {
  const report = formatReport({ ...empty, elapsedMs: 134000, switches: 37, viewMs: [0, 0, 0, 46000] });
  assert.match(report, /2 минуты 14 секунд/);
  assert.match(report, /46 секунд/);
  assert.match(report, /Охранник подтвердил/);
});

test('ties go to the first camera', () => {
  assert.match(formatReport({ ...empty, elapsedMs: 4000, switches: 2, viewMs: [2000, 2000, 0, 0] }), /сборк/);
});

for (const phrase of ['1 раз', '2 раза', '11 раз', '21 раз']) {
  test(phrase, () => {
    const report = formatReport({ ...empty, elapsedMs: 30000, switches: parseInt(phrase), viewMs: [0, 0, 12000, 0] });
    assert.ok(report.includes(phrase + '.'));
    assert.match(report, /кофе/);
  });
}
