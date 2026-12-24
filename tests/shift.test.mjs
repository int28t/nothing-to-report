import test from 'node:test';
import assert from 'node:assert/strict';
import { createShift } from '../shift.mjs';

test('time in a hidden tab is excluded from all counters', () => {
  const shift = createShift(0);
  shift.select(3, 1000);
  shift.setVisible(false, 3000);
  assert.equal(shift.snapshot(12000).elapsedMs, 3000);
  shift.setVisible(true, 13000);
  shift.select(4, 14000);
  shift.select(4, 15000);
  assert.deepEqual(shift.snapshot(16000), {
    camera: 0, elapsedMs: 6000, switches: 3, viewMs: [0, 0, 3000, 1000],
  });
});

test('snapshots are independent and returning to the grid twice is harmless', () => {
  const shift = createShift(100);
  shift.select(0, 150);
  shift.select(1, 200);
  const first = shift.snapshot(300);
  shift.select(0, 700);
  assert.equal(first.viewMs[0], 100);
  assert.equal(shift.snapshot(900).viewMs[0], 500);
  assert.equal(shift.snapshot(900).switches, 2);
});
