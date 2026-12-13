// schedule-engine.js
// Turns the date-to-shift table into: today's shift, shift hours, the block you are in
// (e.g. "Eves, day 3 of 5"), what comes next, and when you can realistically train.
// Pure functions: everything takes a Date, nothing reads the clock, so it is easy to test.
window.SS = window.SS || {};
(function (SS) {
  const pad = n => String(n).padStart(2, '0');

  SS.NAMES = { M: 'Mids', D: 'Days', E: 'Eves', O: 'Off', U: 'No schedule' };
  SS.SHIFT_HOURS_LABEL = { M: '10:30 PM - 7:00 AM', D: '6:30 AM - 3:00 PM', E: '2:30 PM - 11:00 PM' };

  SS.ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  SS.parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  SS.addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  SS.startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  SS.daysBetween = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const dayOfYear = d => SS.daysBetween(new Date(d.getFullYear(), 0, 1), d);
  const atTime = (d, h, m) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m || 0);
  const isWeekend = d => d.getDay() === 0 || d.getDay() === 6;

  // Manual overrides (overtime, trades, vacation): { 'YYYY-MM-DD': 'M'|'D'|'E'|'O' }
  let overrides = {};
  SS.setOverrides = o => { overrides = o || {}; };

  SS.rawType = d => {
    const s = SS.SCHEDULE && SS.SCHEDULE[d.getFullYear()];
    if (!s) return null;
    return s.charAt(dayOfYear(d)) || null;
  };
  SS.typeOf = d => overrides[SS.ymd(d)] || SS.rawType(d) || 'U';
  SS.isOverridden = d => !!overrides[SS.ymd(d)];
  SS.coveredYears = () => Object.keys(SS.SCHEDULE || {}).map(Number).sort();

  // Shift start/end for a work day. Weekends are 12-hour shifts.
  SS.shiftTimes = (d, type) => {
    if (type === 'D') return isWeekend(d)
      ? { start: atTime(d, 6, 30), end: atTime(d, 19, 0) }
      : { start: atTime(d, 6, 30), end: atTime(d, 15, 0) };
    if (type === 'E') return { start: atTime(d, 14, 30), end: atTime(d, 23, 0) };
    if (type === 'M') {
      const next = SS.addDays(d, 1);
      return isWeekend(d)
        ? { start: atTime(d, 18, 30), end: atTime(next, 7, 0) }
        : { start: atTime(d, 22, 30), end: atTime(next, 7, 0) };
    }
    return null;
  };
  SS.isWorkType = t => t === 'M' || t === 'D' || t === 'E';

  // Describes the run of same-type days containing d.
  // { type, start, end, len, idx, prevType, nextType }  (idx is 0-based position in the run)
  SS.runInfo = d => {
    const type = SS.typeOf(d);
    if (type === 'U') return { type, len: 1, idx: 0, prevType: 'U', nextType: 'U' };
    let a = d, b = d, guard = 0;
    while (guard++ < 60 && SS.typeOf(SS.addDays(a, -1)) === type) a = SS.addDays(a, -1);
    guard = 0;
    while (guard++ < 60 && SS.typeOf(SS.addDays(b, 1)) === type) b = SS.addDays(b, 1);
    return {
      type, start: a, end: b,
      len: SS.daysBetween(a, b) + 1,
      idx: SS.daysBetween(a, d),
      prevType: SS.typeOf(SS.addDays(a, -1)),
      nextType: SS.typeOf(SS.addDays(b, 1))
    };
  };

  // The shift you are in right now (a Mids shift that started yesterday counts).
  SS.currentShift = now => {
    for (const off of [-1, 0]) {
      const d = SS.addDays(SS.startOfDay(now), off);
      const t = SS.typeOf(d);
      if (SS.isWorkType(t)) {
        const times = SS.shiftTimes(d, t);
        if (now >= times.start && now < times.end) return { date: d, type: t, ...times };
      }
    }
    return null;
  };

  // The next shift that starts after "now".
  SS.nextShift = now => {
    for (let i = 0; i < 14; i++) {
      const d = SS.addDays(SS.startOfDay(now), i);
      const t = SS.typeOf(d);
      if (SS.isWorkType(t)) {
        const times = SS.shiftTimes(d, t);
        if (times.start > now) return { date: d, type: t, ...times };
      }
    }
    return null;
  };

  // Plain-language training window for a date, based on the shift type and your habits:
  // you train before work, except on Days where you train after.
  SS.trainWindow = d => {
    const t = SS.typeOf(d), we = isWeekend(d);
    const fmt = x => { let h = x.getHours(), m = x.getMinutes(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + pad(m) + ' ' + ap; };
    if (t === 'E') { const s = SS.shiftTimes(d, t).start; return 'Morning is yours. Finish by ' + fmt(new Date(s.getTime() - 2 * 36e5)) + ' (shift starts ' + fmt(s) + ').'; }
    if (t === 'M') {
      const s = SS.shiftTimes(d, t).start;
      return we ? 'Short only. Finish by ' + fmt(new Date(s.getTime() - 2.5 * 36e5)) + ' (shift starts ' + fmt(s) + ').'
                : 'After you wake, finish by ' + fmt(new Date(s.getTime() - 2.5 * 36e5)) + ' (shift starts ' + fmt(s) + ').';
    }
    if (t === 'D') {
      const e = SS.shiftTimes(d, t).end;
      return we ? '12-hour shift ends ' + fmt(e) + '. Walk at most.' : 'After work, from about ' + fmt(new Date(e.getTime() + 45 * 6e4)) + '.';
    }
    if (t === 'O') return 'Any time you feel good.';
    return 'No schedule loaded for this date.';
  };

  // Upcoming days for the week strip.
  SS.strip = (from, n) => Array.from({ length: n }, (_, i) => {
    const d = SS.addDays(SS.startOfDay(from), i);
    return { date: d, ymd: SS.ymd(d), type: SS.typeOf(d), over: SS.isOverridden(d) };
  });
})(window.SS);
