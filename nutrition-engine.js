// nutrition-engine.js
// Daily targets are yours to set (Settings). This adds shift-aware meal timing.
window.SS = window.SS || {};
SS.NUTRITION_DEFAULTS = { cal: 2400, pro: 220, water: 128 };
SS.mealHint = (type, weekend) => {
  if (weekend && (type === 'D' || type === 'M'))
    return 'Twelve hours on shift: pack two protein-first meals plus a shake, and keep water at your station.';
  switch (type) {
    case 'E': return 'Big protein meal around 1 PM before work. Shake or jerky on break. Light, protein-first meal after the shift.';
    case 'M': return 'Protein-first meal around 7 PM before work. Pack a shake and fruit for the shift. Light protein breakfast at 7 AM, then sleep.';
    case 'D': return 'Protein breakfast before 6:30 AM. Pack a lunch with 40 g or more of protein. Eat dinner after training.';
    case 'O': return 'Whole foods, protein first at every meal. Use the day to prep meals for the work block.';
    default:  return 'Protein first at every meal.';
  }
};
