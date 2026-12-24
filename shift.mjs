export function createShift(nowMs) {
  let since = nowMs;
  let visible = true;
  let camera = 0;
  let switches = 0;
  let elapsedMs = 0;
  const viewMs = [0, 0, 0, 0];

  function interval(now) {
    return visible ? now - since : 0;
  }

  function account(now) {
    const delta = interval(now);
    elapsedMs += delta;
    if (camera) viewMs[camera - 1] += delta;
    since = now;
  }

  return {
    select(next, now) {
      account(now);
      if (next === camera) next = 0;
      if (next !== camera) switches++;
      camera = next;
    },
    setVisible(value, now) {
      account(now);
      visible = value;
    },
    snapshot(now) {
      const views = viewMs.slice();
      if (camera) views[camera - 1] += interval(now);
      return { camera, elapsedMs: elapsedMs + interval(now), switches, viewMs: views };
    },
  };
}
