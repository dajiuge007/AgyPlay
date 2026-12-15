export const presets = [240, 200, 160];

// Store fractional progress, not elapsed milliseconds at the previous speed.
export function movementClock() {
  let last, progress;
  return {
    reset(now) { last = now; progress = 0; },
    get progress() { return progress; },
    advance(now, interval) {
      const elapsed = Math.max(0, now - last);
      last = Math.max(last, now);
      // A late frame can move at most one cell. Never replay a backlog.
      progress = elapsed >= interval ? 1 : progress + elapsed / interval;
      if (progress < 1 - 1e-9) return false;
      progress = Math.max(0, progress - 1);
      return true;
    }
  };
}
