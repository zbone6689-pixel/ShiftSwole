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
SS.stepSetting = (perSide, dir) => {
  const e = SS.EQUIPMENT.xceed;
  const v = (perSide == null ? 0 : perSide) + dir * e.step;
  return Math.max(e.min, Math.min(e.max, v));
};
