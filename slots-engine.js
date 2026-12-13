// slots-engine.js
// Time slots for a day: when to wake, lift, leave for work and go to bed, based on the shift block you are in.
// Pure functions: everything takes a Date, nothing reads the clock.
// Times are minutes after midnight of that date. Values of 1440 or more mean after midnight (next day).
window.SS = window.SS || {};
(function (SS) {
  const LATEST_BEFORE = 60;   // never leave later than 1 hour before clock-in
  const PREP = 60;            // minutes between waking and leaving on Days

  SS.fmtMin = m => {
    m = ((Math.round(m) % 1440) + 1440) % 1440;
    let h = Math.floor(m / 60); const mm = m % 60, ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + String(mm).padStart(2, '0') + ' ' + ap;
  };
  const mins = x => x.getHours() * 60 + x.getMinutes();

  // Returns { type, rows:[{k,t,sub}], lift:{start,end}|null, leave, latest, wake, bed }
  // o: { mode: 'PUSH'|'HOLD'|'MIN'|'REST', est: minutes of the planned session, leaveMin: minutes before clock-in }
  SS.daySlots = (d, o) => {
    o = o || {};
    const type = SS.typeOf(d), run = SS.runInfo(d), we = d.getDay() === 0 || d.getDay() === 6;
    const leaveMin = o.leaveMin || 90;
    if (type === 'U') return { type, rows: [] };
    const lastInRun = run.idx === run.len - 1;
    let wake, liftStart = null, leave = null, latest = null, bed, bedLabel = 'Bed', napNote = '', wakeSub = '', order;
    const work = SS.isWorkType(type) ? SS.shiftTimes(d, type) : null;
    if (work) { const s = mins(work.start); leave = s - leaveMin; latest = s - LATEST_BEFORE; }

    if (type === 'E') {
      wake = 480; liftStart = 570; bed = lastInRun && run.nextType !== 'E' ? 1500 : 1470; order = ['wake', 'lift', 'leave', 'bed'];
    } else if (type === 'M') {
      bedLabel = 'Bed after shift';
      if (we) { wake = 900; liftStart = 915; } else { wake = 960; liftStart = 990; }
      if (run.idx === 0 && run.prevType === 'E') { wake = 840; liftStart = null; napNote = 'Optional nap 6:30 to 8:00 PM'; }
      bed = 1935; order = ['wake', 'lift', 'leave', 'bed'];
      if (lastInRun) { bed = 1950; napNote = 'Sleep only until 12:30 PM, then stay up'; }
    } else if (type === 'D') {
      wake = leave - PREP; liftStart = we ? null : 960;
      bed = we ? 1260 : 1215;
      if (!we && lastInRun && run.nextType === 'O') bed = 1320;
      order = ['wake', 'leave', 'lift', 'bed'];
    } else { // day off
      order = ['wake', 'lift', 'bed'];
      const pt = run.prevType, i = run.idx;
      if (pt === 'M') {
        if (i === 0) { wake = 750; liftStart = null; bed = 1290; wakeSub = 'after a short sleep, 8:30 AM to 12:30 PM'; }
        else if (i === 1) { wake = 330; liftStart = 570; bed = 1275; }
        else { wake = 330; liftStart = 600; bed = 1215; }
      } else if (pt === 'D') {
        if (i === 0) { wake = 360; liftStart = 600; bed = 1410; }
        else { wake = 450; liftStart = 630; bed = 1470; }
      } else if (pt === 'E') {
        if (i === 0) { wake = 540; liftStart = null; bed = 1590; }
        else if (i === 1) { wake = 630; liftStart = 750; bed = 1650; }
        else if (i === 2) { wake = 690; liftStart = 870; bed = 1710; }
        else { wake = 750; liftStart = 900; bed = 1800; }
      } else { wake = 480; liftStart = 600; bed = 1380; }
      if (run.nextType === 'D' && i === run.len - 1) {
        const ns = SS.shiftTimes(SS.addDays(d, 1), 'D');
        bed = 1215; napNote = 'Alarm ' + SS.fmtMin(mins(ns.start) - leaveMin - PREP) + ' for Days';
      }
    }

    // lift window
    let lift = null, liftText = null;
    const mode = o.mode;
    if (mode === 'REST') liftText = 'Rest day';
    else if (liftStart != null) {
      let dur = o.est || (mode === 'MIN' ? 35 : 55);
      if (type === 'M' && we) dur = Math.min(dur, 35);
      dur = Math.max(20, Math.round(dur / 5) * 5);
      // lifting must finish before you have to leave
      if (leave != null && type !== 'D' && liftStart + dur > leave - 30) liftStart = Math.max(wake + 15, leave - 30 - dur);
      lift = { start: liftStart, end: liftStart + dur };
      liftText = SS.fmtMin(lift.start) + ' to ' + SS.fmtMin(lift.end);
    } else liftText = type === 'D' && we ? 'Skip, 12-hour shift' : 'None planned';

    const rows = [];
    for (const k of order) {
      if (k === 'wake') rows.push({ k: 'Wake', t: SS.fmtMin(wake), sub: wakeSub });
      else if (k === 'lift') rows.push({ k: 'Lift', t: liftText });
      else if (k === 'leave') rows.push({ k: 'Leave', t: SS.fmtMin(leave), sub: 'latest ' + SS.fmtMin(latest) });
      else if (k === 'bed') rows.push({ k: bedLabel, t: SS.fmtMin(bed), sub: napNote || (bed >= 1440 ? (type === 'M' ? 'tomorrow morning' : 'late tonight, after midnight') : '') });
    }
    return { type, rows, lift, leave, latest, wake, bed };
  };
})(window.SS);
