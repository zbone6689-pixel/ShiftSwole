// bike-engine.js: light, short bike plan for the Yesoul. Never on a Send It day, never more than 3 rides a week.
// Time goes up slowly: +2 minutes per ride, capped.
window.SS = window.SS || {};
SS.BIKE = { MAX_WEEK: 3, START: 12, CAP: 25, FLOOR: 8 };
SS.bikePlan = (mode, bikes, today) => {
  if (mode === 'PUSH') return null;
  const wk = bikes.filter(b => { const d = SS.daysBetween(SS.parseYmd(b.date), today); return d >= 0 && d <= 6; });
  if (wk.length >= SS.BIKE.MAX_WEEK) return null;
  if (bikes.some(b => b.date === SS.ymd(today))) return null;
  const last = bikes.slice().sort((a, b) => a.date.localeCompare(b.date)).pop();
  let min = SS.BIKE.START, note = 'First ride: keep it short and easy.';
  if (last) { min = Math.min(SS.BIKE.CAP, last.min + 2); note = 'Last ride was ' + last.min + ' min, so +2 minutes.'; }
  if (mode !== 'REST') min = Math.min(min, 10);
  return { min, note, text: min + ' min' };
};
SS.BIKE_TIPS = 'Easy pace, you can still talk. Stand up for 30 seconds every 3 minutes.';
