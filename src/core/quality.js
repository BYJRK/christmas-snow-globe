const levels = [1, .85, .7, .55, .45];
const slowFrame = 24, fastFrame = 18.5;

// Returns a function that takes each frame's timestamp and answers with the resolution scale to use.
// It steps down while frames are slow and back up after ten good seconds. A level that has been too
// slow twice is not tried again, so the picture does not keep switching.
export function createQuality() {
  const failures = levels.map(() => 0);
  let level = 0, gaps = [], elapsed = 0, previous, settling = true, good = 0, initial, locked = false;

  function change(next) {
    level = next;
    settling = true;
    good = 0;
  }
  function judge(frame) {
    if (frame > slowFrame) {
      good = 0;
      if (level === 0) initial = frame;
      if (level < levels.length - 1) {
        failures[level]++;
        change(level + 1);
      } else if (frame > initial * .9) {
        // Resolution is not the bottleneck, for example a 30 Hz power saving mode.
        locked = true;
        change(0);
      }
    } else if (frame < fastFrame && level > 0 && failures[level - 1] < 2) {
      if (++good >= 10) change(level - 1);
    } else good = 0;
  }

  return (ms) => {
    const gap = ms - previous;
    previous = ms;
    if (locked) return levels[level];
    if (!(gap < 1000)) {
      // First frame, or the tab was in the background.
      gaps = [];
      elapsed = 0;
      settling = true;
      return levels[level];
    }
    gaps.push(gap);
    elapsed += gap;
    if (elapsed >= 1000 && gaps.length >= 5) {
      const median = gaps.sort((a, b) => a - b)[gaps.length >> 1];
      gaps = [];
      elapsed = 0;
      if (settling) settling = false;
      else judge(median);
    }
    return levels[level];
  };
}
