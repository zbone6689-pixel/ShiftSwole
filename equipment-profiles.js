// equipment-profiles.js
// Bowflex Xceed power rods. Each side has the same rods: 50, 30, 10, 10, 5 lb (105 lb per side, 210 total).
// Any multiple of 5 from 5 to 105 per side can be built. The rated weight is nominal
// (rods only reach it at full bend), so the app tracks the SETTING, not true pounds.
window.SS = window.SS || {};
SS.EQUIPMENT = {
  xceed: { name: 'Bowflex Xceed', rods: [50, 30, 10, 10, 5], step: 5, min: 5, max: 105 }
};

// Fewest rods that add up to `perSide`, e.g. 45 -> [30, 10, 5]. Returns null if impossible.
SS.rodCombo = (perSide, rods) => {
  rods = (rods || SS.EQUIPMENT.xceed.rods).slice().sort((a, b) => b - a);
  let best = null;
  for (let mask = 1; mask < (1 << rods.length); mask++) {
    let sum = 0, pick = [];
    for (let i = 0; i < rods.length; i++) if (mask & (1 << i)) { sum += rods[i]; pick.push(rods[i]); }
    if (sum === perSide && (!best || pick.length < best.length)) best = pick;
  }
  return best;
};
SS.totalLb = perSide => perSide * 2;
// How each kind of equipment is measured. `rods` is the Xceed (per side). Gym machines and cables are lb on the stack,
// dumbbells are lb in each hand, `one` is a single dumbbell used with both hands or one arm.
SS.EQKINDS = {
  rods:  { step: 5, min: 5, max: 105, factor: 2, suffix: '/side',    word: 'per side',      prompt: 'Set each side to', start: { compound: 30, isolation: 15 } },
  stack: { step: 5, min: 5, max: 300, factor: 1, suffix: ' lb',      word: 'lb',            prompt: 'Move the pin to',  start: { compound: 60, isolation: 30 } },
  db:    { step: 5, min: 5, max: 150, factor: 2, suffix: ' lb each', word: 'lb each hand',  prompt: 'Pick dumbbells of', start: { compound: 30, isolation: 15 } },
  one:   { step: 5, min: 5, max: 150, factor: 1, suffix: ' lb',      word: 'lb',            prompt: 'Pick a dumbbell of', start: { compound: 30, isolation: 15 } }
};
SS.eq = name => {
  const ex = (SS.EXERCISES || {})[name] || {}, k = SS.EQKINDS[ex.eq || 'rods'];
  return Object.assign({ kind: ex.eq || 'rods' }, k, ex.start ? { start: { compound: ex.start, isolation: ex.start } } : {});
};
SS.unit = (name, v) => v + SS.eq(name).suffix;
SS.stepSetting = (v, dir, name) => {
  const e = name ? SS.eq(name) : SS.EQKINDS.rods;
  const x = (v == null ? 0 : v) + dir * e.step;
  return Math.max(e.min, Math.min(e.max, x));
};
