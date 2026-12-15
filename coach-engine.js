// coach-engine.js
// Answers the three questions: WHEN to train, HOW to train, HOW HARD.
//   Session modes (hardest to easiest): PUSH > HOLD > MIN > REST
//   PUSH = try to add reps or resistance.  HOLD = same settings, stop 2-3 reps short.
//   MIN  = three key lifts, two sets, about 15-20 minutes.  REST = recover (walk or easy bike).
// Pure functions only. Sessions are { date:'YYYY-MM-DD', mode, workout:'A'|'B'|'C', kneeAfter, exercises:[{name, setting, sets:[{reps, rir}]}] }.
window.SS = window.SS || {};
(function (SS) {
  const LEVELS = ['REST', 'MIN', 'HOLD', 'PUSH'];
  SS.LEVELS = LEVELS;
  SS.KNEE_LABELS = ['Fine', 'Sore', 'Swollen', 'Bad'];
  SS.MODE_INFO = {
    PUSH: { title: 'Send It', blurb: 'Full send. Go for progress. Add reps or one rod step where earned.' },
    HOLD: { title: 'Cruise', blurb: 'Same settings as last time. Stop 2-3 reps short of failure.' },
    MIN:  { title: 'Quick Pump', blurb: 'Three key lifts, two sets. In and out in about 15-20 minutes.' },
    REST: { title: 'Gains Nap', blurb: 'No lifting today. Easy walk or spin bike if you feel like it.' }
  };
  SS.modeName = m => (SS.MODE_INFO[m] ? SS.MODE_INFO[m].title : m).toUpperCase();
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

  // 1) What the calendar alone says about today.
  SS.baseMode = date => {
    const run = SS.runInfo(date), t = run.type, we = date.getDay() === 0 || date.getDay() === 6;
    if (t === 'U') return { mode: 'HOLD', why: 'No schedule is loaded for this date, so I am keeping it moderate.' };
    if (t === 'E') return { mode: 'PUSH', why: 'Eves leave your whole morning free. This is your best training window.' };
    if (t === 'M') return we
      ? { mode: 'REST', why: 'Weekend night shift, twelve hours. Rest, eat and sleep well.' }
      : { mode: 'HOLD', why: 'Mids week: keep your settings and protect your sleep.' };
    if (t === 'D') return we
      ? { mode: 'REST', why: 'Weekend day shift, twelve hours. Rest or take a walk.' }
      : { mode: 'HOLD', why: 'Days week: a short session after work at your current settings.' };
    // Off day
    if (run.prevType === 'M' && run.idx === 0)
      return { mode: 'REST', why: 'First day off after nights. Sleep and recover.' };
    if (run.idx === run.len - 1 && (run.nextType === 'M' || run.nextType === 'D'))
      return { mode: 'HOLD', why: 'Last day off before ' + SS.NAMES[run.nextType] + '. Keep it light and set up your sleep.' };
    return { mode: 'PUSH', why: 'Day off and recovered. Good day to push.' };
  };

  // 2) Adjust for spacing between sessions and how you feel.
  // ctx: { date, sessions, readiness:{sleep,energy,sore,knee}, target }
  SS.decide = ctx => {
    const date = ctx.date, r = ctx.readiness || {}, target = ctx.target || 3;
    const sessions = ctx.sessions || [];
    const base = SS.baseMode(date);
    let level = LEVELS.indexOf(base.mode);
    const reasons = [base.why];
    // Workday upgrade: on a weekday Days or Mids shift, a rested check-in earns a Send It day.
    const wt = SS.typeOf(date);
    if (base.mode === 'HOLD' && (wt === 'D' || wt === 'M') && r.sleep != null && r.energy != null && r.sleep >= 7 && r.energy >= 4 && !(r.sore != null && r.sore >= 4)) {
      level = LEVELS.indexOf('PUSH'); reasons.push('You slept ' + r.sleep + ' hours and have energy ' + r.energy + '/5. That earns a Send It day on a work day.');
    }
    const dates = new Set(sessions.map(s => s.date));
    const key = n => SS.ymd(SS.addDays(date, n));
    let last7 = 0;
    for (let i = 1; i <= 6; i++) if (dates.has(key(-i))) last7++;

    if (dates.has(key(-1)) && dates.has(key(-2))) { level = 0; reasons.push('You trained the last two days. Take today off.'); }
    else if (dates.has(key(-1)) && level === 3) { level = 2; reasons.push('You trained yesterday, so no back-to-back Send It day.'); }
    if (last7 >= target && level > 0) { level = 0; reasons.push('You already have ' + last7 + ' sessions in the last 6 days (target ' + target + ' a week).'); }

    if (SS.phaseInfo && SS.phaseInfo().cap === 'HOLD' && level > 2) { level = 2; reasons.push(SS.phaseInfo().title + ' phase: no Send It days. Same weights.'); }
    let pen = 0;
    if (r.sleep != null) {
      if (r.sleep < 5) { pen += 2; reasons.push('Under 5 hours of sleep.'); }
      else if (r.sleep < 6) { pen += 1; reasons.push('Under 6 hours of sleep.'); }
    }
    if (r.energy != null && r.energy <= 2) { pen += 1; reasons.push('Low energy.'); }
    if (r.sore != null && r.sore >= 4) { pen += 1; reasons.push('Very sore.'); }
    if (pen) level = Math.max(0, level - pen);

    let kneeLimit = 4; // exercises with knee load >= kneeLimit are removed
    if (r.knee >= 3) { kneeLimit = 1; level = Math.min(level, 1); reasons.push('Knee is bad. Upper body only, minimum session at most.'); }
    else if (r.knee === 2) { kneeLimit = 1; reasons.push('Knee is swollen. All leg work is removed today.'); }
    else if (r.knee === 1) { kneeLimit = 2; reasons.push('Knee is sore. Leg extensions are removed today.'); }

    return { mode: LEVELS[level], base: base.mode, reasons, kneeLimit };
  };

  // 3) Build the session for a mode. Alternates workout A / B.
  //    PUSH = full sets, HOLD = two sets each, MIN = the template's three focus lifts, two sets each.
  // Priority muscles (set in Settings). Default is the original plan: back, shoulders, arms.
  SS.DEFAULT_PRIORITY = ['back', 'shoulders', 'arms'];
  SS.priority = SS.DEFAULT_PRIORITY.slice();
  // Time per workout: about 2.2 minutes per set (set, rest, setup) plus 5 minutes to warm up.
  SS.minutes = 60;
  SS.estMinutes = list => Math.round(5 + list.reduce((s, e) => s + e.sets, 0) * 2.2);
  SS.isFocus = name => !!SS.EXERCISES[name] && SS.priority.indexOf(SS.EXERCISES[name].group) >= 0;
  // Group lifts by the Xceed setup they use so you change the machine as little as possible.
  // Order of setups = where each first appears in the plan (so your priority lift still goes first). Floor work goes last.
  SS.rigChanges = list => { let n = 0, prev = null; list.forEach(e => { const r = SS.EXERCISES[e.name].rig; if (r && r !== prev) { n++; prev = r; } }); return Math.max(0, n - 1); };
  SS.rigCount = list => SS.rigChanges(list) + (list.some(e => SS.EXERCISES[e.name].rig) ? 1 : 0);
  SS.rigSort = list => {
    if (!list.length || list.some(e => !SS.EXERCISES[e.name].rig)) return list;
    const order = []; list.forEach(e => { const r = SS.EXERCISES[e.name].rig; if (order.indexOf(r) < 0) order.push(r); });
    let seq = order.filter(r => r !== 'floor' && r !== 'legext');
    if (order.indexOf('legext') >= 0) { const at = seq.indexOf('frame'); if (at >= 0) seq.splice(at + 1, 0, 'legext'); else seq.push('legext'); }
    if (order.indexOf('floor') >= 0) seq.push('floor');
    const out = []; seq.forEach(r => list.forEach(e => { if (SS.EXERCISES[e.name].rig === r) out.push(e); }));
    return out;
  };

  // Which lifts belong to an equipment profile (for the picker).
  SS.allowedIn = (name, profile) => { const x = SS.EXERCISES[name], k = x.eq || (SS.eq(name).kind); if (profile === 'all') return true; if (x.bodyweight) return true; if (profile === 'xceed') return k === 'rods'; if (profile === 'gym') return k !== 'rods'; if (profile === 'dumbbells') return k === 'db' || k === 'one'; return true; };
  SS.planSession = (mode, sessions, kneeLimit, force) => {
    if (mode === 'REST') return null;
    const sorted = sessions.slice().sort((a, b) => (a.date + (a.ts || 0)).localeCompare(b.date + (b.ts || 0)));
    const rot = sorted.filter(x => !/^X/.test(x.workout || ''));
    const lastW = rot.length ? rot[rot.length - 1].workout : null;
    const workout = (force && SS.TEMPLATES[force]) ? force : SS.nextWorkout(lastW), t = SS.TEMPLATES[workout], legDay = workout === 'C', custom = !!t.custom;
    const P = SS.priority, D = SS.DEFAULT_PRIORITY, g = n => SS.EXERCISES[n].group;
    const adj = e => { if (legDay || P.length >= 6) return e.sets; const inP = P.indexOf(g(e.name)) >= 0, inD = D.indexOf(g(e.name)) >= 0; return inP && !inD ? e.sets + 1 : !inP && inD ? Math.max(2, e.sets - 1) : e.sets; };
    let base = t.exercises.map(e => ({ name: e.name, sets: custom ? e.sets : SS.scaleSets(adj(e)) }));
    if (!custom) ((SS.addons || {})[workout] || []).forEach(a => { if (SS.EXERCISES[a.name] && !base.some(b => b.name === a.name)) base.push({ name: a.name, sets: a.sets || 3 }); });
    if (SS.extraSet && mode === 'PUSH' && !custom && SS.phase !== 'deload') base.forEach(b => { b.sets = Math.min(6, b.sets + 1); });
    if (!legDay && !custom && P.indexOf('chest') >= 0 && !base.some(e => e.name === 'Chest Fly')) {
      let at = -1; base.forEach((e, i) => { if (g(e.name) === 'chest') at = i; }); base.splice(at + 1, 0, { name: 'Chest Fly', sets: 2 });
    }
    const same = P.length === D.length && P.every(x => D.indexOf(x) >= 0);
    // custom goals: lifts in priority groups come first (the default plan keeps its tuned order)
    if (!same && !legDay && !custom) base = base.filter(e => P.indexOf(g(e.name)) >= 0).concat(base.filter(e => P.indexOf(g(e.name)) < 0));
    const minNames = same || legDay || custom ? t.min : base.filter(e => P.indexOf(g(e.name)) >= 0 && !SS.EXERCISES[e.name].bodyweight).slice(0, 3).map(e => e.name);
    let list = mode === 'MIN' ? minNames.map(name => ({ name, sets: 2 })) : base.map(e => ({ name: e.name, sets: mode === 'PUSH' ? e.sets : Math.min(e.sets, 2) }));
    const seen = {};
    list = list.map(e => ({ name: custom ? e.name : SS.mapName(e.name), sets: e.sets })).filter(e => !seen[e.name] && (seen[e.name] = true));
    list = list.filter(e => SS.EXERCISES[e.name].knee < (kneeLimit || 4));
    // Deload: about half the sets. Two sets is the floor per lift, so also drop the least important lifts.
    if (SS.phase === 'deload' && mode !== 'MIN' && !custom) {
      const orig = t.exercises.reduce((n, e) => n + adj(e), 0), goal = Math.ceil(orig * 0.5), tot = () => list.reduce((n, e) => n + e.sets, 0), isPri = e => P.indexOf(SS.EXERCISES[e.name].group) >= 0;
      while (tot() > goal && list.length > 4) { let k = -1; for (let i = list.length - 1; i >= 0; i--) if (!isPri(list[i])) { k = i; break; } list.splice(k >= 0 ? k : list.length - 1, 1); }
    }
    // Fit the time you have: trim the least important work first, never the priority lifts before the rest.
    const isP = e => P.indexOf(g2(e.name)) >= 0, g2 = n => SS.EXERCISES[n].group;
    let trimmed = false;
    while (!custom && mode === 'PUSH' && SS.estMinutes(list) > SS.minutes) {
      let k = -1;
      for (let i = list.length - 1; i >= 0; i--) if (!isP(list[i]) && list[i].sets > 2) { k = i; break; }
      if (k >= 0) { list[k].sets--; trimmed = true; continue; }
      for (let i = list.length - 1; i >= 0; i--) if (!isP(list[i]) && list.length > 3) { k = i; break; }
      if (k >= 0) { list.splice(k, 1); trimmed = true; continue; }
      for (let i = list.length - 1; i >= 0; i--) if (list[i].sets > 2) { k = i; break; }
      if (k >= 0) { list[k].sets--; trimmed = true; continue; }
      if (list.length > 3) { list.pop(); trimmed = true; continue; }
      break;
    }
    const before = SS.rigChanges(list);
    if (SS.rigOrder !== false) list = SS.rigSort(list);
    const after = SS.rigChanges(list);
    return { workout, label: t.label, exercises: list, est: SS.estMinutes(list), trimmed, setups: SS.rigCount(list), saved: Math.max(0, before - after) };
  };

  // 4) How hard: double progression on the rod setting (per side, 5 lb steps).
  SS.history = (name, sessions) => {
    const out = [];
    sessions.slice().sort((a, b) => (a.date + (a.ts || 0)).localeCompare(b.date + (b.ts || 0))).forEach(s =>
      (s.exercises || []).forEach(e => {
        const sets = (e.sets || []).filter(x => x && x.reps > 0);
        if (e.name === name && sets.length && (e.setting || (SS.EXERCISES[name] && SS.EXERCISES[name].bodyweight))) out.push({ date: s.date, mode: s.mode, setting: e.setting, sets, feel: e.feel });
      }));
    return out;
  };

  SS.prescribe = (name, mode, sessions, today) => {
    const ex = SS.EXERCISES[name], lo = ex.range[0], hi = ex.range[1];
    const h = SS.history(name, sessions);
    if (ex.bodyweight) {
      if (!h.length) return { setting: null, bodyweight: true, reps: lo + '-' + hi, note: 'Slow and level. Pause 2 seconds each rep.' };
      const last = h[h.length - 1];
      const topped = last.sets.every(x => x.reps >= hi);
      return { setting: null, bodyweight: true, reps: lo + '-' + hi, note: topped ? 'You topped the range. Pause 4 seconds on each rep.' : 'Beat last time: ' + last.sets.map(x => Math.min(hi, x.reps + 1)).join(' / ') + ' per side.' };
    }
    if (!h.length) return { setting: null, calibrate: true, reps: lo + '-' + hi, note: 'First time: a quick calibration finds your setting.' };
    const lastAny = h[h.length - 1];
    // Isolation lifts move in bigger jumps (two steps), compounds in one.
    const isoM = ex.kind === 'isolation' ? 2 : 1, EQ0 = SS.eq(name), wd0 = EQ0.kind === 'rods' ? ' per side' : EQ0.kind === 'plate' ? ' lb per side' : ' lb';
    // Your own call on the last session wins, in any mode: "felt too easy" goes up, "too hard" goes down.
    if (lastAny.feel === 'easy' && lastAny.setting < EQ0.max) { const ns = SS.stepSetting(lastAny.setting, isoM, name); return { setting: ns, reps: lo + '-' + hi, note: 'You said last time felt too easy. Up ' + (isoM > 1 ? 'two steps' : 'a step') + ' (+' + ((ns - lastAny.setting)) + wd0 + '). Make it burn.' }; }
    if (lastAny.feel === 'hard') { const ns = SS.stepSetting(lastAny.setting, -1, name); return { setting: ns, reps: lo + '-' + hi, note: 'You said last time was too hard. Down one step.' }; }
    if (mode !== 'PUSH') return { setting: lastAny.setting, reps: lo + '-' + Math.round((lo + hi) / 2), note: 'Same setting as last time. Stop 2-3 reps short of failure.' };

    const pushes = h.filter(x => x.mode === 'PUSH');
    const basis = pushes.length ? pushes[pushes.length - 1] : lastAny;
    let setting = basis.setting, reps = lo + '-' + hi, note;
    const sets = basis.sets;
    const rirs = sets.map(s => s.rir).filter(x => x != null);
    const avgR = rirs.length ? mean(rirs) : null, minR = rirs.length ? Math.min.apply(null, rirs) : null;
    const allHi = sets.every(s => s.reps >= hi && (s.rir == null || s.rir >= 1));
    const anyBelow = sets.some(s => s.reps < lo);
    const avg = mean(sets.map(s => s.reps));
    const gap = SS.daysBetween(SS.parseYmd(basis.date), today);
    const EQ = SS.eq(name), max = EQ.max, st = EQ.step, wd = EQ.kind === 'rods' ? ' per side' : EQ.kind === 'plate' ? ' lb per side' : ' lb';

    if (gap > 21) { setting = SS.stepSetting(setting, -1, name); note = 'Back after a break. Starting one step lighter.'; }
    else if (allHi) {
      if (setting >= max) note = 'Maxed out on the weight. Slow the tempo (3 seconds down) and chase more reps.';
      else if (minR != null && minR >= 3) { const n = 2 * isoM; setting = SS.stepSetting(setting, +n, name); note = 'Far too easy: every set hit ' + hi + ' with 3+ left. Up ' + n + ' steps (+' + (n * st) + wd + ').'; }
      else { const n = isoM; setting = SS.stepSetting(setting, +n, name); note = 'Earned it: every set hit ' + hi + '. Up ' + (n > 1 ? 'two steps' : 'one step') + ' (+' + (n * st) + wd + '), aim for ' + lo + '+ reps.'; }
    } else if (anyBelow && avg < lo - 2) { setting = SS.stepSetting(setting, -1, name); note = 'Last time was too heavy. Dropping one step.'; }
    else if (!anyBelow && avgR != null && avgR >= 3 && setting < max) { setting = SS.stepSetting(setting, +isoM, name); note = 'Too light: you had about ' + Math.round(avgR) + ' reps left. Up ' + (isoM > 1 ? 'two steps' : 'one step') + '.'; }
    else { note = 'Same setting. Beat last time: ' + sets.map(s => Math.min(hi, s.reps + 1)).join(' / ') + ' reps.'; }
    return { setting, reps, note };
  };

  // Calibration: you try a setting, say how many reps you got and how many were left.
  // reps + reps-left estimates your reps-to-failure, which sets the next guess.
  // A setting is "right" when reps-to-failure lands 2 above your rep range (that is 8-12 reps with about 2 left).
  // First try for a Heavy 5: a bit above the usual start, or about 20% over your current working weight.
  SS.heavyStart = (name, cur) => { const eq = SS.eq(name), base = cur || SS.startGuess(name) * 1.4; return Math.max(eq.min, Math.min(eq.max, Math.round(base * (cur ? 1.2 : 1) / eq.step) * eq.step)); };
  // Warm-up ramp toward a target weight. 3 sets for a heavy test, 2 for a normal lift. Steps are rounded to the equipment.
  SS.warmupFor = (name, w, n) => {
    if (w == null) return []; const eq = SS.eq(name), plan = n >= 3 ? [[0.4, 10], [0.6, 5], [0.8, 3]] : [[0.5, 8], [0.75, 4]], out = [];
    plan.forEach(pr => { const v = Math.max(eq.min, Math.min(eq.max, Math.round(w * pr[0] / eq.step) * eq.step)); if (v < w && (!out.length || out[out.length - 1].w !== v)) out.push({ w: v, reps: pr[1] }); });
    return out;
  };
  SS.heavyOk = (name, mode) => SS.heavy5 !== false && !!SS.EXERCISES[name] && SS.EXERCISES[name].kind === 'compound' && !SS.EXERCISES[name].bodyweight && mode === 'PUSH';
  SS.startGuess = name => SS.eq(name).start[SS.EXERCISES[name].kind === 'compound' ? 'compound' : 'isolation'];
  SS.calibrate = (name, tries, heavy) => {
    const ex = SS.EXERCISES[name], lo = ex.range[0], hi = ex.range[1], eq = SS.eq(name), wd = eq.kind === 'rods' ? ' per side' : eq.kind === 'plate' ? ' lb per side' : ' lb';
    const winLo = lo + 2, winHi = hi + 2, target = (lo + hi) / 2 + 2;
    const t = tries[tries.length - 1], F = t.reps + t.rir, w = t.setting;
    if (heavy) {
      // Heavy 5: as many clean reps as you can. Reps in you (reps + reps left) of 4 to 7 is on target.
      const conv = x => Math.max(eq.min, Math.min(eq.max, Math.round((x.setting * (1 + (x.reps + x.rir) / 30) / (1 + target / 30)) / eq.step) * eq.step));
      if (F >= 4 && F <= 7) { const work = conv(t); return { status: 'locked', setting: work, F, verdict: 'right', short: 'right on', heavy: true, message: 'Heavy 5 done (about ' + F + ' reps in you at ' + w + wd + '). Your working weight is ' + work + wd + ' for ' + lo + '-' + hi + ' reps.' }; }
      const hv = F > 7 ? 'light' : 'heavy', hs = hv === 'light' ? 'too light for a heavy 5' : 'too heavy for a heavy 5';
      let nx = Math.round((w * (1 + F / 30) / (1 + 5.5 / 30)) / eq.step) * eq.step; nx = Math.max(eq.min, Math.min(eq.max, nx));
      if (nx === w) nx = SS.stepSetting(w, hv === 'light' ? 1 : -1, name);
      const sn = tries.some(x => x.setting === nx), lim = (nx === w) || (w >= eq.max && hv === 'light') || (w <= eq.min && hv === 'heavy');
      if (tries.length >= 4 || sn || lim) { const bt = tries.slice().sort((a, b) => Math.abs(a.reps + a.rir - 5.5) - Math.abs(b.reps + b.rir - 5.5))[0], work = conv(bt); return { status: 'locked', setting: work, F, verdict: hv, short: hs, heavy: true, message: 'Close enough. Starting at ' + work + wd + '. The next sessions will fine-tune it.' }; }
      return { status: 'next', setting: nx, F, verdict: hv, short: hs, message: 'That was ' + hs + ' (about ' + F + ' reps in you). Next try: ' + nx + wd + '.' };
    }
    const verdict = F > winHi ? 'light' : F < winLo ? 'heavy' : 'right';
    const short = verdict === 'light' ? 'too light' : verdict === 'heavy' ? 'too heavy' : 'right on';
    if (verdict === 'right') return { status: 'locked', setting: w, F, verdict, short, message: 'Right on. Your working sets start at ' + w + wd + ', and this try counts as set 1.' };
    let next = Math.round((w * (1 + F / 30) / (1 + target / 30)) / eq.step) * eq.step;
    next = Math.max(eq.min, Math.min(eq.max, next));
    if (next === w) next = SS.stepSetting(w, verdict === 'light' ? 1 : -1, name);
    const seen = tries.some(x => x.setting === next);
    const atLimit = (next === w) || (w >= eq.max && verdict === 'light') || (w <= eq.min && verdict === 'heavy');
    if (tries.length >= 4 || seen || atLimit) {
      const best = tries.slice().sort((a, b) => Math.abs(a.reps + a.rir - target) - Math.abs(b.reps + b.rir - target))[0];
      return { status: 'locked', setting: best.setting, F, verdict, short, message: 'Close enough. Starting at ' + best.setting + wd + '. The next sessions will fine-tune it.' };
    }
    return { status: 'next', setting: next, F, verdict, short, message: 'That was ' + short + ' (you had about ' + F + ' reps in you). Next try: ' + next + wd + '.' };
  };

  // Effort verdict for one exercise in a PUSH session. Hold and minimum sessions are held back on purpose.
  SS.verdict = (name, entry, mode) => {
    const ex = SS.EXERCISES[name], lo = ex.range[0];
    const sets = (entry.sets || []).filter(s => s.reps > 0);
    if (ex.bodyweight || !sets.length) return { key: 'na', label: 'Logged', text: 'Logged.' };
    if (mode && mode !== 'PUSH') return { key: 'plan', label: 'On plan', text: 'Effort held back on purpose today.' };
    const rirs = sets.map(s => s.rir).filter(x => x != null);
    if (!rirs.length) return { key: 'na', label: 'No rating', text: 'Log reps left to get a verdict.' };
    const avgR = mean(rirs), meanReps = mean(sets.map(s => s.reps));
    if (meanReps < lo || sets.filter(s => s.reps < lo).length >= 2) return { key: 'heavy', label: 'Too heavy', text: 'Reps fell below ' + lo + '. Drop a step next time.' };
    if (avgR >= 3) return { key: 'light', label: 'Too light', text: 'You had about ' + Math.round(avgR) + ' reps left on average. Add resistance next time.' };
    return { key: 'right', label: 'Right on', text: 'Effort is in the productive zone.' };
  };

  // Strength index in total lb (rods are nominal, so treat it as an index, not true pounds).
  SS.e1rm = (v, reps, name) => Math.round(v * (name ? SS.eq(name).factor : 2) * (1 + reps / 30));
  SS.bestSet = sets => sets.reduce((b, s) => (!b || s.reps > b.reps ? s : b), null);

  // Best strength index per exercise, and which logged entries set a record.
  SS.records = sessions => {
    const sorted = sessions.slice().sort((a, b) => (a.date + (a.ts || 0)).localeCompare(b.date + (b.ts || 0)));
    const best = {}, prs = [];
    sorted.forEach(s => (s.exercises || []).forEach(e => {
      (e.sets || []).forEach(set => {
        if (!(set.reps > 0) || !e.setting) return;
        const v = SS.e1rm(e.setting, set.reps, e.name);
        if (!best[e.name] || v > best[e.name].value) {
          if (best[e.name]) prs.push({ name: e.name, date: s.date, value: v, setting: e.setting, reps: set.reps });
          best[e.name] = { value: v, date: s.date, setting: e.setting, reps: set.reps };
        }
      });
    }));
    return { best, prs };
  };

  // Weight trend: 7-day average, rate per week, and advice.
  SS.weightStats = (weights, today, goal) => {
    const w = weights.slice().sort((a, b) => a.date.localeCompare(b.date));
    if (!w.length) return null;
    const lastDate = SS.parseYmd(w[w.length - 1].date);
    const recent = w.filter(x => SS.daysBetween(SS.parseYmd(x.date), lastDate) <= 6);
    const avg7 = mean(recent.map(x => x.lb));
    const win = w.filter(x => SS.daysBetween(SS.parseYmd(x.date), lastDate) <= 28);
    let rate = null;
    if (win.length >= 4) {
      const t0 = SS.parseYmd(win[0].date);
      const xs = win.map(x => SS.daysBetween(t0, SS.parseYmd(x.date))), ys = win.map(x => x.lb);
      const span = xs[xs.length - 1] - xs[0];
      if (span >= 10) {
        const mx = mean(xs), my = mean(ys);
        const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0), den = xs.reduce((s, x) => s + (x - mx) * (x - mx), 0);
        if (den > 0) rate = (num / den) * 7;
      }
    }
    let advice;
    if (rate == null) advice = 'Weigh in a few mornings a week. The trend needs about two weeks of data.';
    else if (rate > 0.3) advice = 'Trending up about ' + rate.toFixed(1) + ' lb a week. Check portions, or give it another week before changing anything.';
    else if (-rate < 0.5) advice = 'Losing under 0.5 lb a week. If it holds another week, trim about 150 kcal or add an easy 20 minute bike on off days.';
    else if (-rate > 2.5) advice = 'Dropping over 2.5 lb a week. Add about 150 kcal to protect muscle and recovery.';
    else advice = 'On track at about ' + (-rate).toFixed(1) + ' lb a week.';
    return { start: w[0].lb, latest: w[w.length - 1].lb, avg7, rate, advice, count: w.length };
  };
})(window.SS);
