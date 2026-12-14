// bike-engine.js: light, short bike plan for the Yesoul. Never on a Send It day, never more than 3 rides a week.
// Time goes up slowly: +2 minutes per ride, capped.
window.SS = window.SS || {};
SS.BIKE = { MAX_WEEK: 3, START: 12, CAP: 25, FLOOR: 8 };
SS.CARDIO = { bike: { name: 'bike', title: 'Light bike', START: 12, CAP: 25, tips: 'Easy pace, you can still talk. Stand up for 30 seconds every 3 minutes.' }, row: { name: 'rowing', title: 'Easy rowing', START: 10, CAP: 20, tips: 'Easy pace, you can still talk. Legs, then back, then arms on the drive. Arms, back, legs on the return. Never yank.' } };
SS.bikePlan = (mode, bikes, today, kind) => {
  kind = SS.CARDIO[kind] ? kind : 'bike'; const K = SS.CARDIO[kind], mine = bikes.filter(b => (b.kind || 'bike') === kind);
  if (mode === 'PUSH') return null;
  const wk = bikes.filter(b => { const d = SS.daysBetween(SS.parseYmd(b.date), today); return d >= 0 && d <= 6; });
  if (wk.length >= SS.BIKE.MAX_WEEK) return null;
  if (bikes.some(b => b.date === SS.ymd(today))) return null;
  const last = mine.slice().sort((a, b) => a.date.localeCompare(b.date)).pop();
  let min = K.START, note = 'First ' + (kind === 'row' ? 'row' : 'ride') + ': keep it short and easy.';
  if (last) { min = Math.min(K.CAP, last.min + 2); note = 'Last ' + (kind === 'row' ? 'row' : 'ride') + ' was ' + last.min + ' min, so +2 minutes.'; }
  if (mode !== 'REST') min = Math.min(min, 10);
  return { min, note, text: min + ' min', kind, tips: K.tips, title: K.title };
};
SS.BIKE_TIPS = 'Easy pace, you can still talk. Stand up for 30 seconds every 3 minutes.';
