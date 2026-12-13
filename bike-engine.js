// bike-engine.js: light, seat-friendly bike plan for the Yesoul. Never on a Send It day, never more than 3 rides a week.
// Time goes up slowly (2 min) only when the last ride's seat comfort was "fine". Sore seat holds it, a very sore seat cuts it and splits the ride.
window.SS = window.SS || {};
SS.BIKE = { MAX_WEEK: 3, START: 12, CAP: 25, FLOOR: 8 };
SS.bikePlan = (mode, bikes, today) => {
  if (mode === 'PUSH') return null;
  const wk = bikes.filter(b => { const d = SS.daysBetween(SS.parseYmd(b.date), today); return d >= 0 && d <= 6; });
  if (wk.length >= SS.BIKE.MAX_WEEK) return null;
  if (bikes.some(b => b.date === SS.ymd(today))) return null;
  const last = bikes.slice().sort((a, b) => a.date.localeCompare(b.date)).pop();
  let min = SS.BIKE.START, note = 'First ride: keep it short and easy.';
  if (last) {
    if (last.seat === 'fine') { min = Math.min(SS.BIKE.CAP, last.min + 2); note = 'Seat was fine last time, so +2 minutes.'; }
    else if (last.seat === 'sore') { min = last.min; note = 'Seat was sore last time, so same time, no increase.'; }
    else { min = Math.max(SS.BIKE.FLOOR, last.min - 4); note = 'Seat was very sore last time, so shorter today.'; }
  }
  if (mode !== 'REST') min = Math.min(min, 10);
  const split = last && last.seat !== 'fine' && min >= 10;
  return { min, note, split, text: split ? 'Two rides of ' + Math.round(min / 2) + ' min with a break between' : min + ' min' };
};
SS.BIKE_TIPS = 'Easy pace, you can still talk. Stand up for 30 seconds every 3 minutes. A gel seat cover or padded shorts help. Keep the knee slightly bent at the bottom. Stop if the knee swells.';
