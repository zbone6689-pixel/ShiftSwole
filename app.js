// app.js: screens, storage, and wiring. The thinking lives in the *-engine.js files.
(function () {
  'use strict';
  const SS = window.SS;
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = () => new Date();
  const todayDate = () => SS.startOfDay(now());
  const fmtTime = d => { let h = d.getHours(), m = d.getMinutes(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + String(m).padStart(2, '0') + ' ' + ap; };
  const fmtDay = d => d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const WD = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  // ---------- storage ----------
  const KEY = 'ss8';
  const blank = () => ({
    v: 8,
    settings: { name: '', goalFirst: 240, goalLong: 220, target: 3, voice: 'brutal', priority: ['back', 'shoulders', 'arms'], equipment: 'xceed', setupDone: false, phase: 'build', minutes: 60, theme: 'blue', bg: 'charcoal' },
    readiness: {}, sessions: [], weights: [], measures: [], excuses: [], bikes: [], custom: [], addons: {}, overrides: {}, setups: {}, draft: null, lastBackup: null
  });
  let S;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const o = JSON.parse(raw); S = Object.assign(blank(), o); S.measures = S.measures || []; S.excuses = S.excuses || []; S.bikes = S.bikes || []; S.custom = S.custom || []; S.addons = S.addons || {}; S.settings = Object.assign(blank().settings, o.settings); return; }
    } catch (e) { /* fall through to a blank state */ }
    S = blank();
    try { // carry over what V7 stored
      const g = k => localStorage.getItem(k);
      if (g('goal')) S.settings.goalLong = +g('goal') || S.settings.goalLong;
    } catch (e) { /* storage unavailable */ }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('Could not save on this device. Export a backup in Settings.'); }
  }

  // ---------- small UI helpers ----------
  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.style.display = 'block';
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.style.display = 'none'; }, 3500);
  }
  function modal(html) { $('#modalRoot').innerHTML = '<div class="modal-bg" data-act="mclose-bg"><div class="modal">' + html + '</div></div>'; }
  function closeModal() { $('#modalRoot').innerHTML = ''; }
  const typeChip = t => '<span class="chip t-' + t + '">' + esc(SS.NAMES[t]) + '</span>';
  const chips = (field, opts, cur) => '<div class="chips">' + opts.map(o =>
    '<button class="' + (cur === o[1] ? 'on' : '') + '" data-act="ready" data-f="' + field + '" data-v="' + o[1] + '">' + esc(o[0]) + '</button>').join('') + '</div>';

  // ---------- derived state ----------
  let modeOverride = null, editCheckin = false, openEx = 0, screen = 'home';
  // Training phase (Build / Steady / Maintain / Deload). Deload ends by itself after 7 days.
  function syncPhase() {
    const t = todayDate(), r = SS.phaseResolve(S.settings, t);
    if (!S.settings.phaseSince) { S.settings.phaseSince = SS.ymd(t); save(); }
    if (r.ended) { const was = S.settings.phase; S.settings.phase = r.phase; S.settings.phaseSince = SS.ymd(t); delete S.settings.deloadStart; delete S.settings.phaseBack; SS.phase = r.phase; save(); setTimeout(() => toast('Deload is over. Back to ' + SS.PHASES[r.phase].title + '.'), 400); }
    SS.phase = r.phase;
  }
  const effTarget = () => SS.phaseTarget(S.settings.target);
  const wName = s => /^X/.test(s.workout || '') ? (s.label || 'My workout') : 'Workout ' + s.workout;
  function syncCustom() {
    Object.keys(SS.TEMPLATES).forEach(k => { if (/^X/.test(k)) delete SS.TEMPLATES[k]; });
    S.custom = (S.custom || []).map(w => ({ id: w.id, name: w.name, ex: (w.ex || []).filter(e => SS.EXERCISES[e.name]) }));
    S.custom.forEach(w => { SS.TEMPLATES[w.id] = { label: w.name, custom: true, exercises: w.ex.map(e => ({ name: e.name, sets: e.sets })), min: w.ex.slice(0, 3).map(e => e.name) }; });
    SS.addons = {}; Object.keys(S.addons || {}).forEach(k => { SS.addons[k] = (S.addons[k] || []).filter(a => SS.EXERCISES[a.name]); });
  }
  function ctx() {
    syncPhase(); syncCustom();
    const today = todayDate(), ymd = SS.ymd(today), r = S.readiness[ymd] || {};
    const readiness = { sleep: r.sleep, energy: r.energy, sore: r.sore };
    const d = SS.decide({ date: today, sessions: S.sessions, readiness, target: effTarget() });
    const mode = modeOverride || d.mode;
    const plan = SS.planSession(mode, S.sessions, d.kneeLimit);
    const done = S.sessions.find(s => s.date === ymd);
    return { today, ymd, r, d, mode, plan, done };
  }

  // ---------- COACH VOICE ----------
  const THEMES = [['blue', 'Blue', '#1e88e5'], ['fire', 'Fire', '#ff5722'], ['venom', 'Venom', '#00c853'], ['violet', 'Violet', '#8e5cf7'], ['gold', 'Gold', '#ffb300'], ['pink', 'Pink', '#ec407a'], ['cyan', 'Cyan', '#00bcd4']];
  const applyTheme = () => {
    const t = THEMES.filter(x => x[0] === S.settings.theme)[0] || THEMES[0], root = document.documentElement;
    root.dataset.theme = t[0]; root.dataset.bg = S.settings.bg === 'black' ? 'black' : 'charcoal';
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', S.settings.bg === 'black' ? '#000000' : '#0f1115');
  };
  const syncPriority = () => { applyTheme(); SS.rigOrder = S.settings.rigOrder !== 'off'; SS.heavy5 = S.settings.heavy5 !== 'off'; SS.extraSet = S.settings.extraSet === 'on'; SS.minutes = S.settings.minutes || 60; SS.profile = SS.PROFILES[S.settings.equipment] ? S.settings.equipment : 'xceed'; SS.priority = (S.settings.priority && S.settings.priority.length ? S.settings.priority : SS.DEFAULT_PRIORITY).slice(); };
  const voice = (sit, vars) => SS.say(sit, S.settings.voice || 'brutal', SS.ymd(todayDate()), vars);
  const coachHtml = t => t ? '<div class="coach">' + esc(t) + '</div>' : '';
  // Sessions in the 7-day block k weeks back (k = 0 is the last 7 days), and the weekly-target streak.
  const weekN = k => { const t = todayDate(); return S.sessions.filter(x => { const d = SS.parseYmd(x.date); return d >= SS.addDays(t, -7 * k - 6) && d <= SS.addDays(t, -7 * k); }).length; };
  function weekStreak() { const tg = effTarget(); let w = 0; for (let k = 1; k < 52 && weekN(k) >= tg; k++) w++; if (weekN(0) >= tg) w++; return w; }
  function coachLine(c) {
    if (S.draft) return '';
    const tgt = effTarget(), n7 = weekN(0), wk = weekStreak(), vars = { n: n7, t: tgt, left: Math.max(0, tgt - n7), w: wk };
    const pick = (cands, salt) => cands[SS.hash(salt + c.ymd) % cands.length];
    if (c.done) return voice(n7 >= tgt ? pick(['done', 'week_hit'], 'd') : 'done', vars);
    const ex = S.excuses.filter(x => x.date === c.ymd)[0];
    if (ex && modeOverride) return voice(ex.lazy ? 'excuse_lazy' : 'excuse_ok');
    if (c.r.sleep != null && c.r.sleep < 5) return voice('lowsleep');
    if ((c.r.sore != null && c.r.sore >= 4) || c.mode === 'REST') return voice('protect');
    const last = S.sessions.map(s => s.date).sort().pop();
    const gap = last ? SS.daysBetween(SS.parseYmd(last), c.today) : 0;
    if (last && gap >= 4) return voice('gap', { n: gap });
    // Mix it up: the plain line, plus lines about today's workout, your phase and your streak.
    const cands = [c.mode === 'PUSH' ? 'ready' : 'easy'], w = c.plan && c.plan.workout;
    if (w === 'C') cands.push('legday', 'legday'); if (w === 'D') cands.push('armsday', 'armsday');
    if (SS.phase === 'build' || SS.phase === 'maintain' || SS.phase === 'deload') cands.push('phase_' + SS.phase);
    if (wk >= 2) cands.push('streak');
    if (n7 > 0 && n7 < tgt) cands.push(n7 >= tgt - 1 ? 'week_close' : 'week_mid');
    return voice(pick(cands, 'c'), vars);
  }

  function bikeBox(c) {
    if (c.done && c.mode === 'PUSH') return '';
    const kind = S.settings.cardio === 'row' ? 'row' : 'bike', b = SS.bikePlan(c.mode, S.bikes, c.today, kind); if (!b) return '';
    return '<div class="bikebox"><b>' + esc(b.title) + ' (optional): ' + esc(b.text) + '</b> <button class="ghost tiny" data-act="bike">Log it</button> <button class="ghost tiny" data-act="cardiosw">' + (kind === 'row' ? 'Use bike' : 'Use rower') + '</button><div class="small">' + esc(b.note) + ' ' + esc(b.tips) + '</div></div>';
  }

  // Ideal sleep: tonight's bedtime to tomorrow's wake time (both come from the day slots).
  function sleepLine(c, sl) {
    if (!sl || sl.bed == null) return '';
    let txt = 'Ideal sleep: bed ' + SS.fmtMin(sl.bed);
    const nx = SS.daySlots(SS.addDays(c.today, 1), {});
    if (nx && nx.wake != null) {
      const dur = nx.wake + 1440 - sl.bed;
      if (dur >= 180 && dur <= 720) txt = 'Ideal sleep: ' + SS.fmtMin(sl.bed) + ' to ' + SS.fmtMin(nx.wake) + ' · ' + Math.floor(dur / 60) + 'h' + (dur % 60 ? ' ' + (dur % 60) + 'm' : '');
    }
    return '<div class="sleepline">' + esc(txt) + '</div>';
  }
  function slotsHtml(c) {
    const sl = SS.daySlots(c.today, { mode: c.mode, est: c.plan && c.plan.est });
    const r = sl.rows.find(x => x.k === 'Lift');
    if (!r) return '<div class="note">' + esc(SS.trainWindow(c.today)) + '</div>';
    return '<div class="slots"><div class="slot lift"><span class="sk">Lift</span><b>' + esc(r.t) + '</b></div></div>' + sleepLine(c, sl);
  }

  function planLines(plan, mode) {
    let prev = null;
    return plan.exercises.map(e => {
      const rg = SS.EXERCISES[e.name].rig, hdr = rg && rg !== prev ? '<div class="rigtag">' + esc(SS.RIGS[rg]) + '</div>' : ''; if (rg) prev = rg;
      const p = SS.prescribe(e.name, mode, S.sessions, todayDate());
      const sett = p.bodyweight ? 'bodyweight' : p.setting ? SS.unit(e.name, p.setting) : 'find your setting';
      return hdr + '<div class="ex-line"><b>' + (SS.isFocus(e.name) ? '★ ' : '') + esc(e.name) + '</b><span>' + sett + ' · ' + e.sets + '×' + p.reps + '</span></div>';
    }).join('');
  }
  const setupsLine = plan => plan.setups > 1 ? '<div class="small">' + plan.setups + ' machine setups' + (plan.saved > 0 ? ', grouped to save you ' + plan.saved + ' change' + (plan.saved > 1 ? 's' : '') : '') + '.</div>' : '';

  // Meals in order, starting from the next one that is still ahead (timed blocks only).
  function mealsFor(t, weekend, n) {
    let meals = SS.mealPlan(t, weekend); const nowMin = n.getHours() * 60 + n.getMinutes();
    if (meals.length && meals[0].m != null) { let k = meals.findIndex(x => x.m + 60 >= nowMin); if (k < 0) k = 0; meals = meals.slice(k).concat(meals.slice(0, k)); }
    return meals;
  }
  function mealsModal() {
    const c = ctx(), t = SS.typeOf(c.today), weekend = c.today.getDay() === 0 || c.today.getDay() === 6;
    const meals = mealsFor(t, weekend, now());
    modal('<h3>Eat today</h3><div class="small" style="margin-bottom:6px">' + esc(SS.EAT_RULE) + '</div>' + meals.map((x, i) => '<div class="meal full"><b>' + (i === 0 && x.m != null ? 'Next: ' : '') + esc(x.when) + '</b><div>' + esc(x.what) + '</div></div>').join('') + '<button class="full" style="margin-top:10px" data-act="mclose">Got it</button>');
  }

  // ---------- HOME ----------
  // One-screen layout: the page itself never scrolls. Every card has a fixed footprint and
  // the mission card scrolls inside itself when the exercise list is long.
  function renderHome() {
    const n = now(), c = ctx(), t = SS.typeOf(c.today), run = SS.runInfo(c.today);
    const times = SS.isWorkType(t) ? SS.shiftTimes(c.today, t) : null;
    const cs = SS.currentShift(n), ns = SS.nextShift(n);
    let status = '';
    if (cs) status = 'On shift (' + SS.NAMES[cs.type] + ') until ' + fmtTime(cs.end);
    else if (ns) { const h = (ns.start - n) / 36e5; status = 'Next shift: ' + SS.NAMES[ns.type] + ' ' + (h < 24 ? 'in ' + Math.floor(h) + 'h ' + Math.round((h % 1) * 60) + 'm' : fmtDay(ns.start) + ' ' + fmtTime(ns.start)); }
    const yT = SS.typeOf(SS.addDays(c.today, -1));
    const sleepNote = yT === 'M' && n.getHours() < 15 ? '<div class="banner">Coming off a night shift. Sleep first. This plan is for after you wake up.</div>' : '';
    const noSched = t === 'U' ? '<div class="banner">No schedule is loaded for this date. Tap "Change" to set today, or add next year\'s calendar (see README).</div>' : '';
    const blockLine = t === 'U' ? '' : SS.NAMES[t] + (run.len > 1 ? ' · day ' + (run.idx + 1) + ' of ' + run.len : '');
    const weekend = c.today.getDay() === 0 || c.today.getDay() === 6;
    const label = t === 'O' ? 'Day off' : t === 'U' ? 'No schedule' : SS.NAMES[t];

    // today
    const todayCard = '<div class="card c-today"><div class="tscroll"><div class="row" style="align-items:flex-start;gap:8px"><div style="flex:1;min-width:0">' +
      '<div class="big">' + label + '</div>' +
      '<div class="note">' + esc(blockLine) + (times ? ' · ' + fmtTime(times.start) + ' to ' + fmtTime(times.end) : '') + '</div>' +
      (status ? '<div class="note"><b>' + esc(status) + '</b></div>' : '') +
      '</div>' +
      '<div class="col-r">' + typeChip(t) + '<button class="ghost tiny" data-act="dayedit" data-d="' + c.ymd + '">Change</button></div></div>' + slotsHtml(c) + sleepNote + noSched + '</div></div>';

    // check-in
    const r = c.r, complete = r.sleep != null && r.energy != null && r.sore != null;
    const sel = (f, ph, opts, cur) => '<select data-ready="' + f + '" aria-label="' + ph + '"><option value="">' + ph + '</option>' +
      opts.map(o => '<option value="' + o[1] + '"' + (cur === o[1] ? ' selected' : '') + '>' + o[0] + '</option>').join('') + '</select>';
    const checkin = complete && !editCheckin
      ? '<div class="card c-ci"><div class="row"><span class="note" style="flex:1">Check-in: sleep ' + (r.sleep < 5 ? 'under 5' : r.sleep >= 8 ? '8+' : r.sleep) + 'h · energy ' + r.energy + '/5 · sore ' + r.sore + '/5</span><button class="ghost tiny" style="flex:0 0 auto" data-act="editcheckin">Edit</button></div></div>'
      : '<div class="card c-ci"><div class="small" style="margin-bottom:4px">Quick check-in: how are you today?</div><div class="ci-sel">' +
        sel('sleep', 'Sleep', [['Under 5 hrs', 4], ['5 hrs', 5], ['5.5 hrs', 5.5], ['6 hrs', 6], ['6.5 hrs', 6.5], ['7 hrs', 7], ['7.5 hrs', 7.5], ['8+ hrs', 8]], r.sleep) +
        sel('energy', 'Energy', [['1 · low', 1], ['2', 2], ['3', 3], ['4', 4], ['5 · great', 5]], r.energy) +
        sel('sore', 'Soreness', [['1 · none', 1], ['2', 2], ['3', 3], ['4', 4], ['5 · wrecked', 5]], r.sore) + '</div></div>';

    // mission
    let mission;
    const m = SS.MODE_INFO[c.mode];
    const switcher = '<div class="switch"><span class="small">Switch:</span>' +
      ['PUSH', 'HOLD', 'MIN', 'REST'].filter(x => x !== c.mode).map(x => '<button class="ghost tiny" data-act="mode" data-v="' + x + '">' + SS.MODE_INFO[x].title + '</button>').join('') +
      (modeOverride ? '<button class="ghost tiny" data-act="mode" data-v="">Auto</button>' : '') + '</div>';
    if (S.draft) {
      mission = '<div class="card c-mission mission ' + S.draft.mode + '"><div class="mhead"><span class="badge m-' + S.draft.mode + '">' + SS.modeName(S.draft.mode) + '</span> <b>Session in progress</b></div>' +
        '<div class="mscroll"><div class="note">' + esc(S.draft.label) + '</div></div><div class="mfoot"><button class="full" data-act="gotrain">Resume</button></div></div>';
    } else if (c.done) {
      const names = c.done.exercises.map(e => e.name).join(', ');
      mission = '<div class="card c-mission mission PUSH"><div class="mhead"><b>Done for today</b></div><div class="mscroll">' + coachHtml(coachLine(c)) + '<div class="note">' + esc(c.done.workout ? wName(c.done) : 'Session') + ' · ' + SS.modeName(c.done.mode) + '</div><div class="note">' + esc(names) + '</div></div></div>';
    } else {
      const reasons = '<ul class="reasons">' + c.d.reasons.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
      if (c.mode === 'REST' || !c.plan) {
        mission = '<div class="card c-mission mission REST"><div class="mhead"><span class="badge m-REST">' + SS.modeName('REST') + '</span> <b>Rest day</b></div>' +
          '<div class="mscroll">' + coachHtml(coachLine(c)) + '<div class="note">' + esc(m.blurb) + '</div>' + reasons + bikeBox(c) + '</div><div class="mfoot">' + switcher + '</div></div>';
      } else {
        const lines = planLines(c.plan, c.mode);
        mission = '<div class="card c-mission mission ' + c.mode + '"><div class="mhead"><span class="badge m-' + c.mode + '">' + SS.modeName(c.mode) + '</span> <b>' + esc(c.plan.label) + '</b> <span class="small">' + c.plan.exercises.length + ' lifts · ~' + c.plan.est + ' min</span></div>' +
          '<div class="mscroll">' + coachHtml(coachLine(c)) + lines + setupsLine(c.plan) + '<div class="small">★ focus: ' + SS.priority.join(', ') + (c.plan.trimmed ? ' · trimmed to fit your ' + SS.minutes + ' min' : '') + '</div>' + reasons + bikeBox(c) + '<div class="note">' + esc(m.blurb) + '</div></div>' +
          '<div class="mfoot"><button class="full startbtn" data-act="start">Start session</button>' + switcher + '</div></div>';
      }
    }

    // next 7 days
    const strip = SS.strip(c.today, 7).map(x => {
      const has = S.sessions.some(s => s.date === x.ymd);
      return '<div class="day ' + (x.ymd === c.ymd ? 'today ' : '') + (x.over ? 'over' : '') + '" data-act="dayedit" data-d="' + x.ymd + '">' + WD[x.date.getDay()] +
        '<div class="n">' + x.date.getDate() + '</div><span class="t t-' + x.type + '">' + (x.type === 'U' ? '?' : x.type) + '</span><div class="dot ' + (has ? '' : 'none') + '"></div></div>';
    }).join('');
    const stripCard = '<div class="card c-strip"><div class="strip">' + strip + '</div></div>';

    // week count + fuel (scrolls inside if long)
    const last7 = S.sessions.filter(s => { const dd = SS.daysBetween(SS.parseYmd(s.date), c.today); return dd >= 0 && dd <= 6; }).length;
    const meals = mealsFor(t, weekend, n), nx = meals[0];
    const fuelCard = '<div class="card c-fuel"><div class="fscroll"><div class="row" style="align-items:flex-start;gap:10px"><div style="flex:0 0 78px"><div class="stat">' + last7 + '/' + effTarget() + '</div><div class="small">sessions, 7 days</div></div>' +
      '<div style="min-width:0"><b>' + (nx.m != null ? 'Eat next' : 'Eat today') + '</b> <button class="ghost tiny" data-act="meals">All meals</button><div class="meal"><b>' + esc(nx.when) + '</b> ' + esc(nx.what) + '</div></div></div>' + backupNag() + lookNag() + '</div></div>';

    $('#home').innerHTML = '<div class="home-wrap">' + todayCard + checkin + mission + stripCard + fuelCard + '</div>';
  }
  function lookNag() {
    if (!S.sessions.length) return '';
    const m = S.measures[S.measures.length - 1], last = m ? SS.daysBetween(SS.parseYmd(m.date), todayDate()) : 999;
    if (last < 14) return '';
    return '<div class="note" style="margin-top:4px"><b>Check your look.</b> Time for tape measurements and photos. <button class="ghost tiny" data-nav="progress">Open</button></div>';
  }
  function backupNag() {
    if (!S.sessions.length) return '';
    const last = S.lastBackup ? SS.daysBetween(SS.parseYmd(S.lastBackup), todayDate()) : 999;
    if (last < 14) return '';
    return '<div class="note" style="margin-top:6px"><b>Back up your data.</b> Logs live only on this phone. <button class="ghost tiny" data-act="export">Export backup</button></div>';
  }

  // ---------- TRAIN ----------
  function startSession(force) {
    const c = ctx(); const mode = force && c.mode === 'REST' ? 'HOLD' : c.mode;
    const plan = force ? SS.planSession(mode, S.sessions, c.d.kneeLimit, force) : c.plan; if (!plan) return;
    S.draft = {
      date: c.ymd, mode, workout: plan.workout, label: plan.label, ts: Date.now(),
      ex: plan.exercises.map(e => buildEx(e.name, e.sets, mode, c.today))
    };
    openEx = 0; save(); show('train');
  }
  function warmDefault(name, hv) { const pol = S.settings.warmups || 'tests'; return pol === 'all' ? SS.EXERCISES[name].kind === 'compound' : pol === 'tests' ? !!hv : false; }
  function warmPanel(e, i, calibrating) {
    if (e.bw || e.done) return '';
    if (!e.warmOn) return '<button class="ghost tiny" style="margin:6px 0" data-act="warmtoggle" data-i="' + i + '">+ Warm-up sets</button>';
    const W = calibrating ? (e.cal.tries.length === 0 ? (e.cal.next || SS.startGuess(e.name)) : null) : e.setting;
    const w = SS.warmupFor(e.name, W, e.heavy || calibrating ? 3 : 2); e.wd = e.wd || [];
    if (!w.length) return '<button class="ghost tiny" style="margin:6px 0" data-act="warmtoggle" data-i="' + i + '">Hide warm-up</button>';
    return '<div class="warm"><b>Warm up first</b> <span class="small">(not logged, stop well short of failure)</span>' + w.map((x, k) => '<label class="warmrow"><input type="checkbox" data-in="warm" data-i="' + i + '" data-k="' + k + '"' + (e.wd[k] ? ' checked' : '') + '><span>' + esc(SS.unit(e.name, x.w)) + ' × ' + x.reps + '</span></label>').join('') + '<button class="ghost tiny" data-act="warmtoggle" data-i="' + i + '">Hide warm-up</button></div>';
  }
  function buildEx(name, nSets, mode, today) {
    const p = SS.prescribePhase(name, mode, S.sessions, today), bw = !!SS.EXERCISES[name].bodyweight;
    const hv = !bw && p.setting == null && SS.heavyOk(name, mode);
    return {
      name, bw, setting: p.setting, reps: p.reps, note: p.note, done: false, heavy: hv, warmOn: !bw && warmDefault(name, hv), wd: [],
      cal: (!bw && p.setting == null) ? { tries: [], locked: false, skipped: false, next: hv ? SS.heavyStart(name) : null, msg: '', cur: { reps: '', rir: '' } } : null,
      sets: Array.from({ length: nSets }, () => ({ reps: '', rir: '' }))
    };
  }

  // ---------- exercise picker (grouped by muscle) + custom workouts + add-ons ----------
  const GROUPS = [['back', 'Back'], ['chest', 'Chest'], ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['legs', 'Legs'], ['core', 'Core']];
  const EQLABEL = { rods: 'Xceed', bar: 'Barbell', smith: 'Smith', plate: 'Plate machine', db: 'Dumbbells', one: 'Dumbbell', stack: 'Machine', kb: 'Kettlebell' };
  const eqLabel = n => SS.EXERCISES[n].bodyweight ? 'Bodyweight' : (EQLABEL[SS.eq(n).kind] || '');
  let pk = null, cb = null;
  function pickerList() {
    const q = (pk.q || '').trim().toLowerCase();
    const out = GROUPS.map(g => {
      const names = Object.keys(SS.EXERCISES).filter(n => SS.EXERCISES[n].group === g[0] && SS.allowedIn(n, pk.filter) && (!q || n.toLowerCase().indexOf(q) >= 0) && pk.have.indexOf(n) < 0);
      if (!names.length) return '';
      return '<div class="pkgroup"><div class="pkhead">' + g[1] + '</div>' + names.map(n => '<button class="pkitem' + (pk.sel.indexOf(n) >= 0 ? ' on' : '') + '" data-act="pkpick" data-n="' + esc(n) + '"><span>' + (pk.sel.indexOf(n) >= 0 ? '✓ ' : '') + esc(n) + '</span><span class="small">' + esc(eqLabel(n)) + '</span></button>').join('') + '</div>';
    }).join('');
    return out || '<div class="note">Nothing matches. Try another equipment filter.</div>';
  }
  function openPicker(opts) {
    pk = Object.assign({ filter: SS.profile || 'xceed', q: '', sel: [], have: [], mode: 'custom', title: 'Pick lifts' }, opts);
    pickerModal();
  }
  function pickerModal() {
    const multi = pk.mode !== 'swap';
    modal('<h3>' + esc(pk.title) + '</h3><input id="pkQ" type="search" placeholder="Search lifts" value="' + esc(pk.q) + '" autocomplete="off">' +
      '<div class="chips">' + [['xceed', 'Xceed'], ['gym', 'Gym'], ['dumbbells', 'Dumbbells'], ['all', 'All']].map(f => '<button class="' + (pk.filter === f[0] ? 'on' : '') + '" data-act="pkfilter" data-f="' + f[0] + '">' + f[1] + '</button>').join('') + '</div>' +
      '<div id="pkList" class="pklist">' + pickerList() + '</div>' +
      '<div class="row" style="margin-top:12px"><button class="ghost" data-act="pkcancel">Cancel</button>' + (multi ? '<button data-act="pkdone" id="pkDone">Add ' + pk.sel.length + ' lift' + (pk.sel.length === 1 ? '' : 's') + '</button>' : '') + '</div>');
  }
  function builderModal() {
    const est = SS.estMinutes(cb.ex);
    const rows = cb.ex.map((e, i) => '<div class="cbrow"><div class="cbname"><b>' + esc(e.name) + '</b><div class="small">' + esc(SS.EXERCISES[e.name].group) + ' · ' + esc(eqLabel(e.name)) + '</div></div>' +
      '<div class="cbctl"><button class="ghost tiny" data-act="cbsets" data-i="' + i + '" data-d="-1" aria-label="Fewer sets">−</button><span class="cbsets">' + e.sets + ' sets</span><button class="ghost tiny" data-act="cbsets" data-i="' + i + '" data-d="1" aria-label="More sets">+</button>' +
      '<button class="ghost tiny" data-act="cbmove" data-i="' + i + '" data-d="-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>↑</button><button class="ghost tiny" data-act="cbmove" data-i="' + i + '" data-d="1" aria-label="Move down"' + (i === cb.ex.length - 1 ? ' disabled' : '') + '>↓</button><button class="ghost tiny" data-act="cbrm" data-i="' + i + '" aria-label="Remove">✕</button></div></div>').join('');
    modal('<h3>' + (cb.id ? 'Edit workout' : 'New workout') + '</h3><label class="f" for="cbName">Name</label><input id="cbName" type="text" maxlength="30" value="' + esc(cb.name) + '" placeholder="Example: Chest and arms">' +
      (rows || '<div class="note">No lifts yet. Add some from the list.</div>') + '<button class="full ghost" style="margin-top:8px" data-act="cbadd">+ Add lifts</button>' +
      '<div class="small" style="margin-top:6px">' + cb.ex.length + ' lifts · about ' + est + ' min</div>' +
      '<div class="row" style="margin-top:12px"><button class="ghost" data-act="mclose">Cancel</button><button data-act="cbsave">Save workout</button></div>');
  }
  const cbKeepName = () => { const n = $('#cbName'); if (n && cb) cb.name = n.value; };
  function nextCustomId() { let n = 1; while (S.custom.some(w => w.id === 'X' + n)) n++; return 'X' + n; }
  function customCards(mode) {
    const c = ctx();
    const cards = S.custom.map(w => {
      const p = SS.planSession(mode, S.sessions, c.d.kneeLimit, w.id);
      return '<div class="card wkcard"><div class="row" style="align-items:center;gap:8px"><b style="flex:1;min-width:0">' + esc(w.name) + '</b><span class="badge" style="background:#455a64">Mine</span></div>' +
        '<div class="small">' + p.exercises.length + ' lifts · ~' + p.est + ' min</div>' + planLines(p, mode) +
        '<button class="full" style="margin-top:8px" data-act="startw" data-w="' + w.id + '">Start ' + esc(w.name) + '</button>' +
        '<div class="row" style="margin-top:6px"><button class="ghost" data-act="cbedit" data-w="' + w.id + '">Edit</button><button class="ghost" data-act="cbdel" data-w="' + w.id + '">Delete</button></div></div>';
    }).join('');
    return cards + '<div class="card"><button class="full" data-act="cbnew">+ Create my own workout</button><div class="small" style="margin-top:6px">Pick lifts by muscle group. Your workouts sit outside the A, B, C, D rotation.</div></div>';
  }
  function addonLines(w) {
    const a = S.addons[w] || []; if (!a.length) return '';
    return '<div class="small" style="margin-top:4px">Added by you: ' + a.map((x, i) => esc(x.name) + ' <button class="ghost tiny" data-act="rmaddon" data-w="' + w + '" data-i="' + i + '" aria-label="Remove ' + esc(x.name) + '">✕</button>').join(' ') + '</div>';
  }
  const getSetup = name => S.setups[name] || { seat: '', pulley: '' };
  const animOn = {};
  function howTo(name, su, i) {
    const h = SS.HOWTO[name]; if (!h) return '';
    const mine = (su.seat || su.pulley) ? '<div class="note">My notes: ' + esc([su.seat, su.pulley].filter(Boolean).join(' · ')) + '</div>' : '';
    return (SS.animFor(name) ? '<div class="animrow"><button class="full animbtn" data-act="anim" data-n="' + esc(name) + '">' + (animOn[name] ? '■ Hide' : '▶ Show') + ' animation</button></div>' +
        (animOn[name] ? '<div class="animbox" data-n="' + esc(name) + '"><svg viewBox="0 -10 200 170" role="img" aria-label="' + esc(name) + ' motion"></svg><div class="acue small"></div><div class="amus"></div><div class="small">Drawing of the motion. Orange is the main muscle, amber helps. The manual page shows the real machine parts.</div></div>' : '') : '') +
      '<details class="howto"><summary>How to set up and do it</summary><div class="note"><b>Setup:</b> ' + esc(h.gear) + '</div><ol class="steps">' + h.steps.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>' +
      h.keys.map(x => '<div class="hint">' + esc(x) + '</div>').join('') +
      '<div class="small">' + (h.manual ? 'From the Bowflex Xceed manual, page ' + h.page + '.' : 'General guidance' + (h.page ? '; check manual page ' + h.page + ' for the Xceed specifics.' : '.')) + '</div></details>' +
      mine + '<button class="ghost tiny" data-act="setup" data-i="' + i + '">' + (mine ? 'Edit' : 'Add') + ' my seat height / notes</button>';
  }
  function calPanel(e, i) {
    const c = e.cal, guess = c.next || SS.startGuess(e.name), EQ = SS.eq(e.name), combo = EQ.kind === 'rods' ? SS.rodCombo(guess) : null;
    const tries = c.tries.map(t => '<div class="small">' + SS.unit(e.name, t.setting) + ': ' + t.reps + ' reps, ' + t.rir + (t.rir === 4 ? '+' : '') + ' left → ' + esc(t.verdictText || '') + '</div>').join('');
    return '<div class="calpanel"><b>' + (e.heavy ? 'Heavy 5: find your weight' : 'Find your setting') + '</b> <span class="small">try ' + (c.tries.length + 1) + ' of 4</span>' +
      '<div class="note">' + EQ.prompt + ' <b>' + guess + '</b>' + (combo ? ' (' + combo.join(' + ') + ')' : (EQ.kind === 'rods' ? '' : EQ.kind === 'plate' ? ' lb per side' : ' lb')) + '. ' + (e.heavy ? 'Do as many clean reps as you can, aiming for about 5. Stop when your form starts to slip. Then enter what happened.' : 'Do as many clean reps as you can and stop when you have about 2 left. Then enter what happened.') + '</div>' +
      (c.msg ? '<div class="hint">' + esc(c.msg) + '</div>' : '') + tries +
      '<div class="setrow"><span class="small">Try</span><input type="number" inputmode="numeric" min="0" max="60" placeholder="Reps" value="' + esc(c.cur.reps) + '" data-in="calreps" data-i="' + i + '">' +
      '<select data-in="calrir" data-i="' + i + '"><option value="">Reps left</option>' + ['0', '1', '2', '3', '4'].map(v => '<option value="' + v + '"' + (String(c.cur.rir) === v ? ' selected' : '') + '>' + (v === '0' ? '0 (failure)' : v === '4' ? '4+' : v) + ' left</option>').join('') + '</select></div>' +
      '<div class="row"><button data-act="calcheck" data-i="' + i + '">Check this try</button><button class="ghost" data-act="calskip" data-i="' + i + '">I know my setting</button></div></div>';
  }
  function workoutList() {
    const c = ctx(), mode = c.mode === 'REST' ? 'HOLD' : c.mode, nextW = SS.planSession('PUSH', S.sessions, c.d.kneeLimit).workout;
    const note = c.mode === 'REST' ? '<div class="note">Today is a ' + SS.modeName('REST') + ' day. You can still start a workout. It runs as ' + SS.modeName('HOLD') + '.</div>' : '<div class="note">Today: ' + SS.modeName(c.mode) + '. Phase: ' + SS.phaseInfo().title + '. Tap Start on any workout, or look through them first.</div>';
    const cards = ['A', 'B', 'C', 'D'].map(w => {
      const p = SS.planSession(mode, S.sessions, c.d.kneeLimit, w);
      return '<div class="card wkcard"><div class="row" style="align-items:center;gap:8px"><b style="flex:1;min-width:0">' + esc(p.label) + '</b>' + (w === nextW ? '<span class="badge m-PUSH">Next up</span>' : (w === 'D' && SS.phase !== 'build' ? '<span class="badge" style="background:#455a64">Build only</span>' : '')) + '</div>' +
        '<div class="small">' + p.exercises.length + ' lifts · ~' + p.est + ' min' + (p.setups > 1 ? ' · ' + p.setups + ' setups' : '') + '</div>' + planLines(p, mode) + setupsLine(p).replace('class="small"', 'class="small" style="margin-top:4px"') + addonLines(w) +
        '<button class="full" style="margin-top:8px" data-act="startw" data-w="' + w + '">Start ' + esc(p.label) + '</button><button class="ghost full" style="margin-top:6px" data-act="addlift" data-w="' + w + '">+ Add a lift to ' + esc(p.label.split(':')[0]) + '</button></div>';
    }).join('');
    return '<div class="grid"><div class="card"><h2>Workouts</h2>' + note + '</div>' + cards + customCards(mode) + '</div>';
  }
  function renderTrain() {
    const el = $('#train'), d = S.draft;
    if (!d) { el.innerHTML = workoutList(); return; }
    const head = '<div style="padding:4px 14px"><span class="badge m-' + d.mode + '">' + SS.modeName(d.mode) + '</span> <b>' + esc(d.label) + '</b> <span class="small">★ = focus</span><div class="small" style="margin-top:2px">Round button below: tap to rest, hold to stop.</div></div>';
    let prevRig = null;
    const cards = d.ex.map((e, i) => {
      const ex = SS.EXERCISES[e.name], su = getSetup(e.name), open = i === openEx;
      const rg = ex.rig, rigTag = rg && rg !== prevRig ? '<div class="rigtag train">' + esc(SS.RIGS[rg]) + '</div>' : ''; if (rg) prevRig = rg;
      const hist = SS.history(e.name, S.sessions); const last = hist[hist.length - 1];
      const lastTxt = last ? 'Last time: ' + (e.bw ? '' : SS.unit(e.name, last.setting) + ' → ') + last.sets.map(s => s.reps).join(', ') + ' reps (' + last.date + ')' : 'No history yet.';
      const calibrating = !!(e.cal && !e.cal.locked && !e.cal.skipped);
      const tgt = (e.bw ? 'bodyweight' : (e.setting ? SS.unit(e.name, e.setting) : (calibrating ? 'find your setting' : 'pick setting'))) + ' · ' + e.sets.length + ' × ' + e.reps;
      const right = e.done ? '<span class="vchip v-' + (e.verdict ? e.verdict.key : 'na') + '">' + (e.verdict ? e.verdict.label : '✓') + '</span>' : '<span class="small">' + (open ? '▲' : '▼') + '</span>';
      const EQ = SS.eq(e.name), combo = e.setting && EQ.kind === 'rods' ? SS.rodCombo(e.setting) : null;
      const opts = '<option value="">Choose setting</option>' + (function () { let o = ''; for (let v = EQ.min; v <= EQ.max; v += EQ.step) o += '<option value="' + v + '"' + (e.setting === v ? ' selected' : '') + '>' + (EQ.kind === 'rods' ? v + ' per side · ' + (v * 2) + ' lb total' : SS.unit(e.name, v)) + '</option>'; return o; })();
      const setRows = e.sets.map((s, j) => '<div class="setrow"><span class="small">Set ' + (j + 1) + '</span>' +
        '<input type="number" inputmode="numeric" min="0" max="60" placeholder="Reps (' + esc(e.reps) + ')" value="' + esc(s.reps) + '" data-in="reps" data-i="' + i + '" data-j="' + j + '">' +
        '<select data-in="rir" data-i="' + i + '" data-j="' + j + '"><option value="">Reps left</option>' + ['0', '1', '2', '3', '4'].map(v => '<option value="' + v + '"' + (String(s.rir) === v ? ' selected' : '') + '>' + (v === '0' ? '0 (failure)' : v === '4' ? '4+' : v) + ' left</option>').join('') + '</select></div>').join('');
      const work = calibrating ? calPanel(e, i) :
        (e.bw ? '' : '<div class="stepper"><button class="ghost" data-act="step" data-i="' + i + '" data-d="-1">−</button><select data-in="setting" data-i="' + i + '">' + opts + '</select><button class="ghost" data-act="step" data-i="' + i + '" data-d="1">+</button></div>' +
          '<div class="small">' + (EQ.kind !== 'rods' ? '' : combo ? 'Rods each side: ' + combo.join(' + ') + ' (nominal weight)' : 'Rod setting not chosen yet') + '</div>') +
 setRows + '<div class="row" style="margin-top:6px"><button class="ghost tiny" data-act="addset" data-i="' + i + '"' + (e.sets.length >= 8 ? ' disabled' : '') + '>+ Add a set</button>' + (e.sets.length > 1 && !e.sets[e.sets.length - 1].reps ? '<button class="ghost tiny" data-act="rmset" data-i="' + i + '">Remove last set</button>' : '') + '</div><button class="full" style="margin-top:8px" data-act="exdone" data-i="' + i + '">Done with ' + esc(e.name) + '</button>';
      return rigTag + '<div class="ex-card"><div class="ex-head" data-act="exopen" data-i="' + i + '"><div><b>' + (SS.isFocus(e.name) ? '★ ' : '') + esc(e.name) + '</b><div class="tgt">' + tgt + '</div></div>' + right + '</div>' +
        (open ? '<div class="ex-body">' +
          howTo(e.name, su, i) +
          '<div class="note">' + esc(ex.tips) + '</div><div class="note">' + esc(lastTxt) + '</div>' + (calibrating ? '' : '<div class="hint">' + esc(e.cal && e.cal.msg ? e.cal.msg : e.note) + '</div>') +
          (calibrating || !e.done ? warmPanel(e, i, calibrating) : '') + work + (e.done || e.sets.some(x => +x.reps > 0) ? '' : (e.bw || calibrating ? '' : '<button class="ghost full" style="margin-top:6px" data-act="retest" data-i="' + i + '">Retest my weight' + (SS.heavyOk(e.name, d.mode) ? ' (Heavy 5)' : '') + '</button>') + '<button class="ghost full" style="margin-top:6px" data-act="swap" data-i="' + i + '">Swap this lift</button>') + '</div>' : '') + '</div>';
    }).join('');
    el.innerHTML = head + cards + '<div class="grid"><div class="row wide"><button class="ghost" data-act="sessadd">+ Add a lift (today only)</button></div><div class="row wide"><button class="danger" data-act="discard">Discard</button><button data-act="finish">Finish session</button></div></div>';
    if (scrollEx) { scrollEx = false; const cards = el.querySelectorAll('.ex-card'), c = cards[openEx]; if (c) window.scrollTo(0, Math.max(0, c.getBoundingClientRect().top + window.scrollY - 60)); }
  }
  let scrollEx = false;
  let restEnd = 0, restTotal = 0, restTimer, restDone;
  // Rest lengths: heavy compounds get longer than isolation work.
  SS.restSecs = function (name) { const x = SS.EXERCISES[name]; return x && x.kind === 'compound' ? 120 : 75; };
  function restBtnSet(cls, txt, pct) {
    const b = $('#restBtn'), t = $('#restTxt'); if (!b) return;
    b.classList.toggle('idle', cls === 'idle'); b.classList.toggle('go', cls === 'go');
    if (t) t.textContent = txt; b.style.setProperty('--p', pct == null ? 0 : pct);
  }
  function stopRest() { clearInterval(restTimer); clearTimeout(restDone); restEnd = 0; restBtnSet('idle', 'Rest'); }
  function startRest(sec) {
    clearInterval(restTimer); clearTimeout(restDone);
    restTotal = sec; restEnd = Date.now() + sec * 1000;
    const tick = () => {
      const msLeft = restEnd - Date.now(), left = Math.ceil(msLeft / 1000);
      if (msLeft <= 0) {
        clearInterval(restTimer); restEnd = 0; restBtnSet('go', 'GO');
        try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { }
        restDone = setTimeout(() => restBtnSet('idle', 'Rest'), 4000); return;
      }
      restBtnSet('run', Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'), Math.round((1 - msLeft / (restTotal * 1000)) * 100));
    };
    tick(); restTimer = setInterval(tick, 250);
  }
  function restTap() {
    const d = S.draft, e = d && d.ex[openEx >= 0 ? openEx : 0];
    startRest(e ? SS.restSecs(e.name) : 90);
  }
  (function () {
    const b = $('#restBtn'); if (!b) return; let hold = null, long = false;
    b.addEventListener('pointerdown', () => { long = false; clearTimeout(hold); hold = setTimeout(() => { long = true; stopRest(); try { navigator.vibrate && navigator.vibrate(40); } catch (e) { } }, 600); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, () => clearTimeout(hold)));
    b.addEventListener('click', ev => { ev.preventDefault(); if (long) { long = false; return; } restTap(); });
    b.addEventListener('contextmenu', ev => ev.preventDefault());
  })();
  function finishModal() {
    modal('<h3>Finish session</h3><label class="f">Notes (optional)</label><textarea id="sessNote" rows="2"></textarea><div class="row" style="margin-top:12px"><button class="ghost" data-act="mclose">Back</button><button data-act="savesession">Save session</button></div>');
  }
  function saveSession() {
    const d = S.draft; if (!d) return;
    const exs = d.ex.map(e => {
      const sets = e.sets.filter(s => +s.reps > 0).map(s => ({ reps: +s.reps, rir: s.rir === '' ? null : +s.rir }));
      const entry = { name: e.name, setting: e.bw ? null : e.setting, sets };
      if (e.cal && e.cal.tries.length) entry.calib = e.cal.tries.map(t => ({ setting: t.setting, reps: t.reps, rir: t.rir }));
      entry.verdict = SS.verdict(e.name, entry, d.mode).key;
      return entry;
    }).filter(e => e.sets.length);
    if (!exs.length) { toast('Log at least one set first, or discard the session.'); return; }
    if (exs.some(e => !SS.EXERCISES[e.name].bodyweight && !e.setting)) { toast('Pick a rod setting for every lift you logged.'); return; }
    const before = SS.records(S.sessions).best;
    const sess = { date: d.date, ts: Date.now(), mode: d.mode, workout: d.workout, label: /^X/.test(d.workout || '') ? d.label : undefined, phase: SS.phase, note: ($('#sessNote') || {}).value || '', exercises: exs };
    S.sessions.push(sess);
    const after = SS.records(S.sessions).best;
    const prs = Object.keys(after).filter(k => after[k].date === d.date && (before[k] && after[k].value > before[k].value));
    S.draft = null; save(); closeModal(); show('home'); reviewModal(sess, prs);
  }
  let lastReview = null;
  const feelBtns = (si, ei, e, m) => '<span class="feelrow"><button class="ghost tiny feelbtn' + (e.feel === 'easy' ? ' on' : '') + '" data-act="feel" data-si="' + si + '" data-ei="' + ei + '" data-f="easy"' + (m ? ' data-m="1"' : '') + '>Felt too easy</button><button class="ghost tiny feelbtn' + (e.feel === 'hard' ? ' on' : '') + '" data-act="feel" data-si="' + si + '" data-ei="' + ei + '" data-f="hard"' + (m ? ' data-m="1"' : '') + '>Too hard</button></span>';
  function reviewModal(sess, prs) {
    lastReview = { sess, prs }; const si = S.sessions.indexOf(sess);
    const rows = sess.exercises.map((e, ei) => {
      const v = SS.verdict(e.name, e, sess.mode), nx = SS.prescribe(e.name, 'PUSH', S.sessions, todayDate());
      return '<div class="ex-line"><b>' + esc(e.name) + '</b><span class="vchip v-' + v.key + '">' + v.label + '</span></div><div class="small" style="margin-bottom:4px">' + esc(v.text + (nx.setting ? ' Next time: ' + SS.unit(e.name, nx.setting) + '.' : '')) + '</div>' + (SS.EXERCISES[e.name].bodyweight ? '' : feelBtns(si, ei, e, true));
    }).join('');
    const vs = sess.exercises.map(e => SS.verdict(e.name, e, sess.mode).key), cnt = k => vs.filter(x => x === k).length;
    const sit = prs.length ? 'pr' : cnt('heavy') > cnt('right') ? 'heavy' : cnt('light') > cnt('right') ? 'light' : cnt('right') ? 'right' : 'done';
    modal('<h3>Session review</h3>' + coachHtml(voice(sit)) + (prs.length ? '<div class="hint">New best: ' + esc(prs.join(', ')) + '</div>' : '') + rows + '<button class="full" style="margin-top:10px" data-act="mclose">Done</button>');
  }

  // ---------- PROGRESS ----------
  function trendSvg(w, goal) {
    if (w.length < 2) return '<div class="small">Add a few weigh-ins to see your trend.</div>';
    const pts = w.slice().sort((a, b) => a.date.localeCompare(b.date)).slice(-60);
    const t0 = SS.parseYmd(pts[0].date), X = p => SS.daysBetween(t0, SS.parseYmd(p.date));
    const span = Math.max(1, X(pts[pts.length - 1]));
    const avg = pts.map((p, i) => { const win = pts.filter(q => { const dd = SS.daysBetween(SS.parseYmd(q.date), SS.parseYmd(p.date)); return dd >= 0 && dd <= 6; }); return { x: X(p), y: win.reduce((s, q) => s + q.lb, 0) / win.length }; });
    const ys = pts.map(p => p.lb).concat(goal ? [goal] : []);
    const lo = Math.floor(Math.min.apply(null, ys) - 2), hi = Math.ceil(Math.max.apply(null, ys) + 2);
    const W = 320, H = 150, L = 34, R = 8, T = 8, B = 20;
    const px = x => L + (x / span) * (W - L - R), py = y => T + (1 - (y - lo) / (hi - lo)) * (H - T - B);
    const line = avg.map((p, i) => (i ? 'L' : 'M') + px(p.x).toFixed(1) + ' ' + py(p.y).toFixed(1)).join(' ');
    const dots = pts.map(p => '<circle cx="' + px(X(p)).toFixed(1) + '" cy="' + py(p.lb).toFixed(1) + '" r="2.5" fill="#6b7585"/>').join('');
    const gl = goal && goal >= lo && goal <= hi ? '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + py(goal) + '" y2="' + py(goal) + '" stroke="#4caf50" stroke-dasharray="4 3"/><text x="' + (L + 2) + '" y="' + (py(goal) - 3) + '">goal ' + goal + '</text>' : '';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Weight trend">' + gl + dots + '<path d="' + line + '" fill="none" stroke="#4a86d8" stroke-width="2.5"/>' +
      '<text x="2" y="' + (T + 8) + '">' + hi + '</text><text x="2" y="' + (H - B) + '">' + lo + '</text><text x="' + L + '" y="' + (H - 4) + '">' + pts[0].date.slice(5) + '</text><text x="' + (W - R - 30) + '" y="' + (H - 4) + '">' + pts[pts.length - 1].date.slice(5) + '</text></svg>' +
      '<div class="small">Dots are weigh-ins. The blue line is the 7-day average, which is the number to trust.</div>';
  }
  // ----- photos (IndexedDB, phone only) -----
  const ANGLES = ['front', 'side', 'back'];
  function pdb() {
    return new Promise((res, rej) => {
      try {
        const rq = indexedDB.open('ss8photos', 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore('p', { keyPath: 'id', autoIncrement: true });
        rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error);
      } catch (e) { rej(e); }
    });
  }
  const pall = () => pdb().then(db => new Promise((res, rej) => { const r = db.transaction('p').objectStore('p').getAll(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })).catch(() => []);
  const pput = rec => pdb().then(db => new Promise((res, rej) => { const t = db.transaction('p', 'readwrite'); t.objectStore('p').add(rec); t.oncomplete = res; t.onerror = () => rej(t.error); }));
  const pdel = id => pdb().then(db => new Promise((res, rej) => { const t = db.transaction('p', 'readwrite'); t.objectStore('p').delete(id); t.oncomplete = res; t.onerror = () => rej(t.error); }));
  function shrink(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const sc = Math.min(1, 720 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
        cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', 0.75));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); }; img.src = url;
    });
  }
  function addPhoto(angle, file) {
    if (!file) return;
    shrink(file).then(data => pput({ angle, date: SS.ymd(todayDate()), ts: Date.now(), data })).then(() => { toast('Photo saved on this phone.'); if (screen === 'progress') renderPhotos(); })
      .catch(() => toast('Could not save that photo.'));
  }
  let photoCache = [];
  function photoView(id) {
    const p = photoCache.filter(x => x.id === id)[0]; if (!p) return;
    modal('<h3>' + esc(p.angle) + ' · ' + esc(p.date) + '</h3><img class="photobig" src="' + p.data + '" alt="progress photo"><div class="row" style="margin-top:10px"><button class="ghost" data-act="mclose">Close</button><button class="danger" data-act="photodel" data-id="' + id + '">Delete</button></div>');
  }
  function photoDel(id) { if (!confirm('Delete this photo from your phone?')) return; pdel(id).then(() => { closeModal(); renderPhotos(); }); }
  function renderPhotos() {
    const box = $('#photoBox'); if (!box) return;
    pall().then(all => {
      photoCache = all;
      box.innerHTML = ANGLES.map(a => {
        const L = all.filter(x => x.angle === a).sort((x, y) => x.ts - y.ts), f = L[0], l = L[L.length - 1];
        const th = (p, cap) => p ? '<div class="ph" data-act="photoview" data-id="' + p.id + '"><img src="' + p.data + '" alt="' + a + ' ' + cap + '"><span>' + cap + ' ' + esc(p.date.slice(5)) + '</span></div>' : '<div class="ph empty"><span>' + cap + '</span></div>';
        return '<div class="phrow"><b>' + a[0].toUpperCase() + a.slice(1) + '</b><div class="phpair">' + th(f, 'First') + (L.length > 1 ? th(l, 'Latest') : th(null, 'Latest')) + '</div>' +
          '<label class="ghost addph">Add photo<input type="file" accept="image/*" data-photo="' + a + '"></label></div>';
      }).join('');
    });
  }
  function reportCard() {
    const today = todayDate(), tgt = effTarget(), ago = n => SS.ymd(SS.addDays(today, -n));
    const inBlock = k => S.sessions.filter(s => { const d = SS.parseYmd(s.date); return d >= SS.addDays(today, -7 * k - 6) && d <= SS.addDays(today, -7 * k); }).length;
    const n = inBlock(0), met = k => inBlock(k) >= tgt;
    let streak = 0; for (let k = 1; k < 52 && met(k); k++) streak++; if (met(0)) streak++;
    const w = S.sessions.filter(s => s.date >= ago(6) && s.mode === 'PUSH'), vs = [];
    w.forEach(s => s.exercises.forEach(e => { if (['right', 'light', 'heavy'].includes(e.verdict)) vs.push(e.verdict); }));
    const lightPct = vs.length ? vs.filter(x => x === 'light').length / vs.length : 0;
    const stalled = Object.keys(SS.EXERCISES).filter(nm => {
      if (SS.EXERCISES[nm].bodyweight) return false; const h = SS.history(nm, S.sessions); if (h.length < 3) return false;
      const l3 = h.slice(-3); return l3.every(x => x.setting === l3[0].setting) && SS.bestSet(l3[2].sets).reps <= SS.bestSet(l3[0].sets).reps;
    });
    const lazy = S.excuses.filter(x => x.date >= ago(6) && x.lazy).length;
    const bikeMin = S.bikes.filter(b => b.date >= ago(6)).reduce((s, b) => s + b.min, 0);
    let fix = 'Keep stacking weeks.';
    if (n < tgt) fix = 'Get ' + (tgt - n) + ' more session' + (tgt - n > 1 ? 's' : '') + ' in to hit your target of ' + tgt + '.';
    else if (lightPct >= .4) fix = 'You are going too light. Add resistance when you finish with 3+ reps left.';
    else if (stalled.length) fix = stalled[0] + ' has stalled. Same setting, no new reps in 3 sessions. Chase more reps or add a step.';
    const sit = n >= tgt ? 'week_hit' : lazy ? 'excuse_lazy' : n === 0 ? 'week_zero' : n >= tgt - 1 ? 'week_close' : 'week_mid';
    return '<div class="card wide"><h2>This week</h2>' + coachHtml(voice(sit, { n: n, t: tgt, left: Math.max(0, tgt - n), w: streak })) +
      '<div class="row" style="margin:6px 0"><div><div class="stat">' + n + '/' + tgt + '</div><div class="small">sessions, last 7 days</div></div><div><div class="stat">' + streak + '</div><div class="small">week streak</div></div><div><div class="stat">' + lazy + '</div><div class="small">lazy excuses</div></div></div>' +
      '<div class="note">Cardio (bike or rower): ' + bikeMin + ' min this week.</div>' +
      '<div class="note"><b>Fix this:</b> ' + esc(fix) + '</div></div>';
  }
  function renderProgress() {
    const today = todayDate(), ws = SS.weightStats(S.weights, today, S.settings.goalFirst);
    const dayAgo = n => SS.ymd(SS.addDays(today, -n));

    // Your look
    const ms = S.measures, firstM = ms[0], lastM = ms[ms.length - 1];
    const KEYS = [['waist', 'Waist'], ['shoulders', 'Shoulders'], ['chest', 'Chest'], ['arm', 'Arm (flexed)']];
    const mCells = KEYS.map(k => {
      const cur = lastM && lastM[k[0]], base = firstM && firstM[k[0]];
      const d = (cur != null && base != null && ms.length > 1) ? (cur - base >= 0 ? '+' : '') + (cur - base).toFixed(1) + ' in' : '';
      return '<div class="mcell"><label class="f" for="m_' + k[0] + '">' + k[1] + '</label><input id="m_' + k[0] + '" type="number" inputmode="decimal" step="0.25" placeholder="' + (cur != null ? cur : 'in') + '"><div class="small">' + (d ? d + ' since first' : (cur != null ? 'last ' + cur : '')) + '</div></div>';
    }).join('');
    const look = '<div class="card wide"><h2>Your look</h2><div class="note">Photos and a tape measure show muscle gain that the scale hides. Same light, same pose, same time of day, every 2 weeks.</div>' +
      '<div id="photoBox" class="small">Loading photos…</div>' +
      '<h3 style="margin-top:12px">Tape measurements (inches)</h3><div class="mgrid">' + mCells + '</div><button class="full" style="margin-top:8px" data-act="savemeasure">Save measurements</button>' +
      '<div class="small">Waist down while shoulders and arm hold or grow is the look you want.</div></div>';

    // Effort
    const rated = []; S.sessions.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(sx => { if (sx.mode === 'PUSH') (sx.exercises || []).forEach(e => { if (['right', 'light', 'heavy'].includes(e.verdict)) rated.push(e.verdict); }); });
    const rr = rated.slice(-24), cnt = k => rr.filter(x => x === k).length, pct = k => rr.length ? Math.round(cnt(k) / rr.length * 100) : 0;
    let eAdv = 'Do a few Send It days and this will tell you if you are hitting the productive zone.';
    if (rr.length >= 6) eAdv = pct('right') >= 60 ? 'Most of your work is in the productive zone. Keep logging reps left honestly.' : pct('light') >= pct('heavy') ? 'You are going too light too often. Trust the rep prompts and add resistance when you finish with 3 or more reps left.' : 'You are going too heavy too often. Reps should reach the bottom of the range. Drop a step when they do not.';
    const effort = '<div class="card"><h3>Effort check</h3>' + (rr.length ? '<div class="effbar"><i class="v-right" style="flex:' + pct('right') + '"></i><i class="v-light" style="flex:' + pct('light') + '"></i><i class="v-heavy" style="flex:' + pct('heavy') + '"></i></div>' +
      '<div class="small">Right on ' + pct('right') + '% · Too light ' + pct('light') + '% · Too heavy ' + pct('heavy') + '% (last ' + rr.length + ' lifts on Send It days)</div>' : '') + '<div class="note">' + eAdv + '</div></div>';

    // Health
    const rd = Object.keys(S.readiness).filter(k => k >= dayAgo(13)).map(k => S.readiness[k]);
    const av = f => { const v = rd.map(x => x[f]).filter(x => x != null); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length) : null; };
    const sl = av('sleep'), en = av('energy'), n14 = S.sessions.filter(x => x.date >= dayAgo(13)).length;
    const health = '<div class="card"><h3>Health, last 14 days</h3><div class="row" style="margin:6px 0"><div><div class="stat">' + (sl != null ? sl.toFixed(1) : '–') + '</div><div class="small">avg sleep (h)</div></div><div><div class="stat">' + (en != null ? en.toFixed(1) : '–') + '</div><div class="small">avg energy /5</div></div><div><div class="stat">' + (n14 / 2).toFixed(1) + '</div><div class="small">sessions/week</div></div></div>' +
      '<div class="note">' + (sl != null && sl < 6 ? 'Sleep is running short. On shift work, protecting sleep beats an extra workout.' : 'Fill in the check-in on Home to track this.') + '</div></div>';

    // Scale (optional)
    let wCard = '<div class="card wide"><h3>Scale (optional)</h3><div class="small">One number among several. Photos, measurements and strength tell you more.</div>' +
      '<div class="row" style="margin-top:6px"><input id="wIn" type="number" inputmode="decimal" step="0.1" placeholder="Weight (lb)"><button data-act="addweight" style="flex:0 0 90px">Add</button></div>';
    if (ws) {
      wCard += '<div class="row" style="margin:10px 0"><div><div class="stat">' + ws.avg7.toFixed(1) + '</div><div class="small">7-day average</div></div>' +
        '<div><div class="stat">' + (ws.latest - ws.start >= 0 ? '+' : '') + (ws.latest - ws.start).toFixed(1) + '</div><div class="small">since first (' + ws.start + ')</div></div></div>' +
        '<div class="note">' + esc(ws.advice) + '</div>' + trendSvg(S.weights, 0);
    }
    wCard += '</div>';

    // consistency
    const bars = []; for (let k = 7; k >= 0; k--) {
      const end = SS.addDays(today, -7 * k), start = SS.addDays(end, -6);
      const n = S.sessions.filter(s => { const dd = SS.parseYmd(s.date); return dd >= start && dd <= end; }).length; bars.push(n);
    }
    const mx = Math.max(effTarget(), ...bars, 1);
    const cons = '<div class="card"><h3>Weekly consistency</h3><div class="bar">' + bars.map(n => '<div class="' + (n >= effTarget() ? 'hit' : '') + '" style="height:' + Math.max(3, (n / mx) * 100) + '%"><span>' + n + '</span></div>').join('') + '</div><div class="small">Sessions per 7-day block, oldest to newest. Green = target of ' + S.settings.target + ' met.</div></div>';

    // strength
    const rec = SS.records(S.sessions);
    const names = Object.keys(SS.EXERCISES).filter(n => !SS.EXERCISES[n].bodyweight && SS.history(n, S.sessions).length);
    const str = '<div class="card"><h3>Strength</h3>' + (names.length ? names.map(n => {
      const h = SS.history(n, S.sessions), last = h[h.length - 1], b = rec.best[n], first = h[0];
      const f = SS.e1rm(first.setting, SS.bestSet(first.sets).reps, n), l = SS.e1rm(last.setting, SS.bestSet(last.sets).reps, n);
      const delta = h.length > 1 ? (l - f >= 0 ? '+' : '') + (l - f) : '';
      return '<div class="ex-line"><b>' + (SS.isFocus(n) ? '★ ' : '') + esc(n) + '</b><span>Last: ' + SS.unit(n, last.setting) + ' × ' + last.sets.map(s => s.reps).join(', ') + ' · best index ' + (b ? b.value : '') + (delta ? ' (' + delta + ' since start)' : '') + '</span></div>';
    }).join('') + '<div class="small">Index = total rod lb × (1 + reps ÷ 30). Rods are nominal, so use it to compare yourself with yourself.</div>' : '<div class="note">Log a session to see your numbers.</div>') + '</div>';

    const VL = { right: 'Right on', light: 'Too light', heavy: 'Too heavy', plan: 'On plan' };
    const hist = '<div class="card wide"><h3>History</h3>' + (S.sessions.length ? S.sessions.slice().reverse().slice(0, 20).map(s =>
      '<details><summary>' + s.date + ' · ' + (s.workout ? wName(s) : 'Session') + ' · ' + SS.modeName(s.mode) + '</summary>' +
      s.exercises.map((e, ei) => '<div class="note">' + esc(e.name) + ': ' + (e.setting ? SS.unit(e.name, e.setting) + ' × ' : 'bodyweight × ') + e.sets.map(x => x.reps).join(', ') + (VL[e.verdict] ? ' · ' + VL[e.verdict] : '') + (e.setting ? '<div>' + feelBtns(S.sessions.indexOf(s), ei, e, false) + '</div>' : '') + '</div>').join('') + (s.note ? '<div class="small">' + esc(s.note) + '</div>' : '') + '</details>').join('') : '<div class="note">No sessions yet.</div>') + '</div>';
    $('#progress').innerHTML = '<div class="grid">' + reportCard() + look + effort + health + str + cons + wCard + hist + '</div>';
    renderPhotos();
  }

  // ---------- SETTINGS ----------
  function renderSettings() {
    const s = S.settings, yrs = SS.coveredYears();
    const ov = Object.keys(S.overrides).sort();
    const inp = (id, label, v, type, extra) => '<label class="f" for="' + id + '">' + label + '</label><input id="' + id + '" data-set="' + id + '" type="' + (type || 'text') + '" value="' + esc(v) + '" ' + (extra || '') + '>';
    const GL = [['back', 'Back'], ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['chest', 'Chest'], ['legs', 'Legs'], ['core', 'Core']], pr = SS.priority;
    const lookCard = '<div class="card wide"><h2>Look</h2><label class="f">Accent color</label><div class="swatches">' + THEMES.map(x => '<button class="swatch' + ((s.theme || 'blue') === x[0] ? ' on' : '') + '" data-act="theme" data-t="' + x[0] + '" style="background:' + x[2] + '" aria-label="' + x[1] + '"><span>' + x[1] + '</span></button>').join('') + '</div>' +
      '<label class="f" for="bg">Background</label><select id="bg" data-set="bg"><option value="charcoal"' + (s.bg !== 'black' ? ' selected' : '') + '>Charcoal</option><option value="black"' + (s.bg === 'black' ? ' selected' : '') + '>Pure black</option></select></div>';
    const goalCard = '<div class="card wide"><h2>Your goal</h2><div class="note">Pick the muscles you want to build most, as many as you like. They go first, get an extra set, and get the star. Pick all of them for an even plan with no extra emphasis. Your workout time keeps the session from running long.</div><div class="chips">' +
      GL.map(o => '<label class="chip"><input type="checkbox" data-prio="' + o[0] + '"' + (pr.indexOf(o[0]) >= 0 ? ' checked' : '') + '> ' + o[1] + '</label>').join('') + '</div>' +
      '<div class="small">Starting plan: back, shoulders, arms. Change it any time. The next session uses it.</div></div>';
    const PH = SS.PHASES, wk = SS.phaseWeeks(s, todayDate()), curPh = s.phase || 'build';
    const phaseCard = '<div class="card wide"><h2>Training phase</h2><label class="f" for="phaseSel">Where you are right now</label><select id="phaseSel" data-phase="1">' +
      Object.keys(PH).map(k => '<option value="' + k + '"' + (curPh === k ? ' selected' : '') + '>' + PH[k].title + '</option>').join('') + '</select>' +
      '<div class="note" style="margin-top:6px">' + esc(PH[curPh].blurb) + '</div>' +
      (curPh === 'deload' && s.deloadStart ? '<div class="small">Deload started ' + s.deloadStart + '. It ends on its own and returns you to ' + PH[s.phaseBack && PH[s.phaseBack] ? s.phaseBack : 'steady'].title + '.</div>' :
        (wk ? '<div class="small">Week ' + wk + ' of ' + PH[curPh].title + '.' + ((curPh === 'build' || curPh === 'steady') && wk >= 6 ? ' About time for a deload week if you feel beat up or the weights stopped moving.' : '') + '</div>' : '')) + '</div>';
    $('#settings').innerHTML = '<div class="grid">' + phaseCard + lookCard + goalCard +
      '<div class="card"><h2>You</h2>' + inp('name', 'Name', s.name) + inp('goalFirst', 'First goal weight (lb, optional)', s.goalFirst, 'number', 'inputmode="decimal"') + inp('goalLong', 'Long-term goal weight (lb, optional)', s.goalLong, 'number', 'inputmode="decimal"') +
      '<label class="f" for="minutes">Time for each workout</label><select id="minutes" data-set="minutes">' + [30, 45, 60, 75, 90].map(n => '<option value="' + n + '"' + ((s.minutes || 60) === n ? ' selected' : '') + '>' + n + ' minutes</option>').join('') + '</select><label class="f" for="warmups">Warm-up sets</label><select id="warmups" data-set="warmups"><option value="tests"' + ((s.warmups || 'tests') === 'tests' ? ' selected' : '') + '>Before Heavy 5 tests only</option><option value="all"' + (s.warmups === 'all' ? ' selected' : '') + '>Before every big lift</option><option value="off"' + (s.warmups === 'off' ? ' selected' : '') + '>Off (you can still add them per lift)</option></select><label class="f" for="extraSet">One extra set on Send It days</label><select id="extraSet" data-set="extraSet"><option value="off"' + (s.extraSet !== 'on' ? ' selected' : '') + '>Off</option><option value="on"' + (s.extraSet === 'on' ? ' selected' : '') + '>On (about 2 more minutes per lift)</option></select><label class="f" for="heavy5">Heavy 5 test to find weights (big lifts, Send It days)</label><select id="heavy5" data-set="heavy5"><option value="on"' + (s.heavy5 !== 'off' ? ' selected' : '') + '>On</option><option value="off"' + (s.heavy5 === 'off' ? ' selected' : '') + '>Off (use the standard finder)</option></select><label class="f" for="rigOrder">Order lifts by machine setup</label><select id="rigOrder" data-set="rigOrder"><option value="on"' + (s.rigOrder !== 'off' ? ' selected' : '') + '>On: fewer machine changes</option><option value="off"' + (s.rigOrder === 'off' ? ' selected' : '') + '>Off: priority order only</option></select><label class="f" for="voice">Coach voice</label><select id="voice" data-set="voice">' + [['mild', 'Mild'], ['sergeant', 'Drill sergeant'], ['brutal', 'Brutal']].map(o => '<option value="' + o[0] + '"' + ((s.voice || 'brutal') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select><label class="f" for="target">Sessions per week</label><select id="target" data-set="target">' + [2, 3, 4, 5].map(n => '<option' + (s.target === n ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
      '<div class="card"><h2>Schedule</h2><div class="note">' + esc(SS.SCHEDULE_TEAM || '') + ' Team calendar loaded for ' + (yrs.join(', ') || 'no years') + '.</div>' +
      '<div class="small">Add the next year in schedule-data.js (see README). Manual changes you made:</div>' +
      (ov.length ? ov.map(k => '<div class="note">' + k + ': ' + SS.NAMES[S.overrides[k]] + '</div>').join('') + '<button class="ghost" data-act="clearov">Clear all changes</button>' : '<div class="note">None.</div>') + '</div>' +
      '<div class="card"><h2>Equipment</h2><label class="f" for="equipment">Where you train</label><select id="equipment" data-set="equipment">' + Object.keys(SS.PROFILES).map(k => '<option value="' + k + '"' + ((s.equipment || 'xceed') === k ? ' selected' : '') + '>' + SS.PROFILES[k].name + '</option>').join('') + '</select><div class="small">' + esc(SS.PROFILES[s.equipment || 'xceed'].blurb) + ' Switching is fine: each setup keeps its own weights and history. The next session uses the new setup.</div></div>' +
      '<div class="card wide"><h2>Your data</h2><div class="note">Everything is stored on this phone. Back it up now and then. Progress photos stay on this phone only and are not included in the backup file.</div><div class="row"><button data-act="export">Export backup</button><button class="ghost" data-act="importpick">Import backup</button></div>' +
      '<input type="file" id="importFile" accept="application/json,.json" style="display:none"><div class="small" style="margin-top:6px">' + (S.lastBackup ? 'Last backup: ' + S.lastBackup : 'No backup yet.') + '</div>' +
      '<button class="danger full" style="margin-top:10px" data-act="reset">Reset all data</button></div>' +
      '<div class="card wide"><h3>Install on your phone</h3><div class="note">iPhone: Share, then Add to Home Screen. Android: menu, then Install app. It works offline after the first load.</div><div class="small">ShiftSwole V8.35</div><button class="ghost" style="margin-top:8px" data-act="updateapp">Get latest version</button><div class="small">Your logs and settings are kept.</div></div></div>';
  }

  // ---------- navigation / rendering ----------
  function show(id) {
    screen = id;
    document.body.classList.toggle('home-mode', id === 'home'); document.body.classList.toggle('on-train', id === 'train');
    document.querySelectorAll('.screen').forEach(x => x.classList.toggle('active', x.id === id));
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.nav === id));
    render(); window.scrollTo(0, 0);
  }
  function render() {
    $('#hdrDate').textContent = (S.settings.name ? S.settings.name + ' · ' : '') + fmtDay(todayDate());
    ({ home: renderHome, train: renderTrain, progress: renderProgress, settings: renderSettings })[screen]();
    if (SS.animStart && document.querySelector('.animbox')) SS.animStart();
  }

  function dayModal(ymd) {
    const d = SS.parseYmd(ymd), raw = SS.rawType(d) || 'U', cur = SS.typeOf(d);
    modal('<h3>' + fmtDay(d) + '</h3><div class="note">Scheduled: ' + SS.NAMES[raw] + (SS.isOverridden(d) ? ' · changed to ' + SS.NAMES[cur] : '') + '</div><div class="small">Change this day to:</div><div class="chips">' +
      ['D', 'E', 'M', 'O'].map(t => '<button class="' + (cur === t ? 'on' : '') + '" data-act="setday" data-d="' + ymd + '" data-v="' + t + '">' + SS.NAMES[t] + '</button>').join('') +
      '</div><div class="row"><button class="ghost" data-act="setday" data-d="' + ymd + '" data-v="">Back to schedule</button><button class="ghost" data-act="mclose">Close</button></div>');
  }

  // ---------- first-run setup ----------
  function showSetup() {
    const GL = [['back', 'Back'], ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['chest', 'Chest'], ['legs', 'Legs'], ['core', 'Core']];
    $('#modalRoot').innerHTML = '<div class="modal-bg"><div class="modal setup"><h3>Welcome to ShiftSwole</h3><div class="note">A few quick choices. You can change all of them later in Settings.</div>' +
      '<label class="f" for="wzName">Your name</label><input id="wzName" type="text" autocomplete="off">' +
      '<label class="f">Where do you train?</label>' + Object.keys(SS.PROFILES).map((k, i) => '<label class="opt"><input type="radio" name="wzEq" value="' + k + '"' + (i === 0 ? ' checked' : '') + '><span><b>' + SS.PROFILES[k].name + '</b><br><span class="small">' + SS.PROFILES[k].blurb + '</span></span></label>').join('') +
      '<label class="f">Muscles you want to build most (pick any, or all)</label><div class="chips">' + GL.map(o => '<label class="chip"><input type="checkbox" data-wzprio="' + o[0] + '"' + (['back', 'shoulders', 'arms'].indexOf(o[0]) >= 0 ? ' checked' : '') + '> ' + o[1] + '</label>').join('') + '</div>' +
      '<label class="f" for="wzMinutes">Time for each workout</label><select id="wzMinutes">' + [30, 45, 60, 75, 90].map(n => '<option value="' + n + '"' + (n === 60 ? ' selected' : '') + '>' + n + ' minutes</option>').join('') + '</select>' +
      '<label class="f" for="wzTarget">Sessions per week</label><select id="wzTarget">' + [2, 3, 4, 5].map(n => '<option' + (n === 3 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
      '<label class="f" for="wzVoice">Coach voice</label><select id="wzVoice"><option value="mild" selected>Mild</option><option value="sergeant">Drill sergeant</option><option value="brutal">Brutal (swears)</option></select>' +
      '<div class="small" style="margin-top:6px">The shift calendar is the D Team rotation. Weights and logs stay on this phone.</div>' +
      '<div id="wzErr" class="hint"></div><button class="full wzstart" data-act="wzdone">Start</button></div></div>';
  }

  // ---------- events ----------
  document.addEventListener('click', ev => {
    const nav = ev.target.closest('[data-nav]'); if (nav) { show(nav.dataset.nav); return; }
    const el = ev.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act, i = +el.dataset.i, d = S.draft;
    if (a === 'mclose-bg') { if (ev.target === el) closeModal(); return; }
    switch (a) {
      case 'mclose': closeModal(); break;
      case 'pkpick': { const n = el.dataset.n;
        if (pk.mode === 'swap' && d) { const old = d.ex[pk.i], ne = buildEx(n, old.sets.length, d.mode, todayDate()); d.ex[pk.i] = ne; closeModal(); save(); render(); toast('Swapped to ' + n + '.'); break; }
        const k = pk.sel.indexOf(n); if (k >= 0) pk.sel.splice(k, 1); else pk.sel.push(n);
        const on = pk.sel.indexOf(n) >= 0; el.classList.toggle('on', on); el.firstChild.textContent = (on ? '✓ ' : '') + n;
        const dn = $('#pkDone'); if (dn) dn.textContent = 'Add ' + pk.sel.length + ' lift' + (pk.sel.length === 1 ? '' : 's'); break; }
      case 'pkfilter': pk.filter = el.dataset.f; pickerModal(); break;
      case 'pkcancel': if (pk.mode === 'custom') builderModal(); else closeModal(); break;
      case 'pkdone': {
        if (pk.mode === 'custom') { pk.sel.forEach(n => cb.ex.push({ name: n, sets: SS.EXERCISES[n].kind === 'compound' ? 3 : 3 })); builderModal(); break; }
        if (pk.mode === 'addon') { S.addons[pk.w] = (S.addons[pk.w] || []).concat(pk.sel.map(n => ({ name: n, sets: 3 }))); syncCustom(); save(); closeModal(); render(); toast(pk.sel.length ? 'Added. It will show up in this workout every time.' : 'Nothing picked.'); break; }
        if (pk.mode === 'session' && d) { pk.sel.forEach(n => d.ex.push(buildEx(n, 3, d.mode, todayDate()))); save(); closeModal(); render(); toast(pk.sel.length ? 'Added for today.' : 'Nothing picked.'); break; }
        closeModal(); break; }
      case 'cbnew': cb = { id: null, name: '', ex: [] }; builderModal(); break;
      case 'cbedit': { const w = S.custom.filter(x => x.id === el.dataset.w)[0]; if (!w) break; cb = { id: w.id, name: w.name, ex: w.ex.map(x => ({ name: x.name, sets: x.sets })) }; builderModal(); break; }
      case 'cbdel': { const w = S.custom.filter(x => x.id === el.dataset.w)[0]; if (w && confirm('Delete "' + w.name + '"? Your logged sessions stay.')) { S.custom = S.custom.filter(x => x.id !== w.id); syncCustom(); save(); render(); } break; }
      case 'cbadd': cbKeepName(); openPicker({ mode: 'custom', title: 'Add lifts', have: cb.ex.map(x => x.name) }); break;
      case 'cbsets': { cbKeepName(); const e = cb.ex[i]; e.sets = Math.max(1, Math.min(8, e.sets + (+el.dataset.d))); builderModal(); break; }
      case 'cbmove': { cbKeepName(); const j = i + (+el.dataset.d); if (j >= 0 && j < cb.ex.length) { const t = cb.ex[i]; cb.ex[i] = cb.ex[j]; cb.ex[j] = t; } builderModal(); break; }
      case 'cbrm': cbKeepName(); cb.ex.splice(i, 1); builderModal(); break;
      case 'cbsave': {
        cbKeepName(); const nm = (cb.name || '').trim();
        if (!nm) { toast('Give the workout a name.'); break; } if (!cb.ex.length) { toast('Add at least one lift.'); break; }
        if (cb.id) { const w = S.custom.filter(x => x.id === cb.id)[0]; if (w) { w.name = nm; w.ex = cb.ex; } } else S.custom.push({ id: nextCustomId(), name: nm, ex: cb.ex });
        syncCustom(); save(); closeModal(); cb = null; render(); toast('Workout saved.'); break; }
      case 'addlift': { const t = SS.TEMPLATES[el.dataset.w]; openPicker({ mode: 'addon', w: el.dataset.w, title: 'Add a lift to ' + (t ? t.label.split(':')[0] : 'workout'), have: (SS.planSession('PUSH', S.sessions, 4, el.dataset.w).exercises || []).map(x => x.name) }); break; }
      case 'rmaddon': { const a = S.addons[el.dataset.w] || []; a.splice(i, 1); S.addons[el.dataset.w] = a; syncCustom(); save(); render(); break; }
      case 'sessadd': if (d) openPicker({ mode: 'session', title: 'Add a lift for today', have: d.ex.map(x => x.name) }); break;
      case 'swap': if (d) openPicker({ mode: 'swap', i, title: 'Swap ' + d.ex[i].name, filter: 'all', have: d.ex.map(x => x.name) }); break;
      case 'ready': {
        const ymd = SS.ymd(todayDate()); S.readiness[ymd] = S.readiness[ymd] || {};
        S.readiness[ymd][el.dataset.f] = +el.dataset.v; editCheckin = false; modeOverride = null; save(); render(); break;
      }
      case 'editcheckin': editCheckin = true; render(); break;
      case 'mode': {
        const v = el.dataset.v || null, cc = ctx(), ymd0 = SS.ymd(todayDate());
        if (v && cc.d.mode === 'PUSH' && v !== 'PUSH' && !S.excuses.some(x => x.date === ymd0)) {
          modal('<h3>Backing off today?</h3><div class="note">What is the reason?</div>' + [['sore', 'Sore or hurt'], ['sleep', 'Bad sleep'], ['work', 'Work ran long'], ['life', 'Family or life'], ['lazy', 'Just don\'t feel like it']].map(o => '<button class="full ghost" style="margin:4px 0" data-act="excuse" data-r="' + o[0] + '" data-v="' + v + '">' + o[1] + '</button>').join('') + '<button class="full" style="margin-top:6px" data-act="mclose">Never mind, I\'ll train</button>');
        } else { modeOverride = v; render(); }
        break;
      }
      case 'excuse': { S.excuses.push({ date: SS.ymd(todayDate()), reason: el.dataset.r, lazy: el.dataset.r === 'lazy' }); modeOverride = el.dataset.v; save(); closeModal(); render(); break; }
      case 'start': startSession(); break;
      case 'startw': startSession(el.dataset.w); break;
      case 'gotrain': show('train'); break;
      case 'dayedit': dayModal(el.dataset.d); break;
      case 'setday': {
        const day = SS.parseYmd(el.dataset.d), v = el.dataset.v;
        if (!v || v === SS.rawType(day)) delete S.overrides[el.dataset.d]; else S.overrides[el.dataset.d] = v;
        SS.setOverrides(S.overrides); modeOverride = null; save(); closeModal(); render(); break;
      }
      case 'clearov': if (confirm('Clear every manual schedule change?')) { S.overrides = {}; SS.setOverrides({}); save(); render(); } break;
      case 'exopen': openEx = (openEx === i ? -1 : i); scrollEx = openEx >= 0; render(); break;
      case 'exdone': { const e = d.ex[i]; e.verdict = SS.verdict(e.name, { sets: e.sets.filter(x => +x.reps > 0).map(x => ({ reps: +x.reps, rir: x.rir === '' ? null : +x.rir })) }, d.mode); } d.ex[i].done = true; openEx = d.ex.findIndex(e => !e.done); save(); startRest(SS.restSecs(d.ex[i].name)); scrollEx = openEx >= 0; render(); break;
      case 'step': { const e = d.ex[i]; e.setting = SS.stepSetting(e.setting, +el.dataset.d, e.name); save(); render(); break; }
      case 'setup': {
        const name = d.ex[i].name, cur = getSetup(name);
        const seat = prompt('Your seat height or setting for ' + name, cur.seat || ''); if (seat === null) break;
        const pulley = prompt('Any other note (pulley, grip, position)', cur.pulley || ''); if (pulley === null) break;
        S.setups[name] = { seat, pulley }; save(); render(); break;
      }
      case 'calcheck': {
        const e = d.ex[i], c = e.cal, reps = parseInt(c.cur.reps, 10);
        if (!(reps >= 0) || c.cur.reps === '' || c.cur.rir === '') { toast('Enter your reps and how many were left.'); break; }
        const setting = c.next || SS.startGuess(e.name);
        c.tries.push({ setting, reps, rir: +c.cur.rir });
        const r = SS.calibrate(e.name, c.tries, e.heavy); c.tries[c.tries.length - 1].verdictText = r.short; c.msg = r.message;
        if (r.status === 'locked') {
          c.locked = true; e.setting = r.setting;
          const t = c.tries.filter(x => x.setting === r.setting)[0];
          if (t && e.sets[0] && !e.sets[0].reps) { e.sets[0].reps = String(t.reps); e.sets[0].rir = String(t.rir); }
        } else { c.next = r.setting; c.cur = { reps: '', rir: '' }; }
        save(); render(); break;
      }
      case 'retest': { const e = d.ex[i], hv = SS.heavyOk(e.name, d.mode); e.heavy = hv; e.warmOn = (S.settings.warmups || 'tests') !== 'off' ? (hv || (S.settings.warmups === 'all' && SS.EXERCISES[e.name].kind === 'compound')) : false; e.wd = []; e.cal = { tries: [], locked: false, skipped: false, next: hv ? SS.heavyStart(e.name, e.setting) : null, msg: '', cur: { reps: '', rir: '' } }; e.setting = null; save(); render(); break; }
      case 'feel': { const sx = S.sessions[+el.dataset.si], ex = sx && sx.exercises[+el.dataset.ei]; if (!ex) break; const f = el.dataset.f; if (ex.feel === f) delete ex.feel; else ex.feel = f; save(); if (el.dataset.m && lastReview) reviewModal(lastReview.sess, lastReview.prs); else render(); break; }
      case 'warmtoggle': { const e = d.ex[i]; e.warmOn = !e.warmOn; save(); render(); break; }
      case 'addset': { const e = d.ex[i]; if (e.sets.length < 8) e.sets.push({ reps: '', rir: '' }); save(); render(); break; }
      case 'rmset': { const e = d.ex[i]; if (e.sets.length > 1 && !e.sets[e.sets.length - 1].reps) e.sets.pop(); save(); render(); break; }
      case 'calskip': { const e = d.ex[i]; e.cal.skipped = true; e.setting = e.cal.next || SS.startGuess(e.name); save(); render(); break; }
      case 'photoview': photoView(+el.dataset.id); break;
      case 'photodel': photoDel(+el.dataset.id); break;
      case 'wzdone': {
        const pr = Array.prototype.slice.call(document.querySelectorAll('[data-wzprio]')).filter(x => x.checked).map(x => x.dataset.wzprio);
        if (pr.length < 1) { const er = $('#wzErr'); if (er) { er.textContent = 'Pick at least one muscle group above.'; er.scrollIntoView({ block: 'center' }); } toast('Pick at least one muscle group.'); break; }
        const eqEl = document.querySelector('[name=wzEq]:checked');
        Object.assign(S.settings, { name: $('#wzName').value.trim(), equipment: eqEl ? eqEl.value : 'xceed', priority: pr, target: +$('#wzTarget').value, minutes: +$('#wzMinutes').value, voice: $('#wzVoice').value, setupDone: true });
        syncPriority(); save(); closeModal(); show('home'); break;
      }
      case 'updateapp': {
        toast('Updating...');
        (navigator.serviceWorker ? navigator.serviceWorker.getRegistrations() : Promise.resolve([])).then(rs => Promise.all(rs.map(r => r.unregister())))
          .then(() => window.caches ? caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))) : null).then(() => location.reload());
        break;
      }
      case 'theme': S.settings.theme = el.dataset.t; applyTheme(); save(); render(); break;
      case 'meals': mealsModal(); break;
      case 'bike': {
        const kd = S.settings.cardio === 'row' ? 'row' : 'bike', b = SS.bikePlan(ctx().mode, S.bikes, todayDate(), kd);
        modal('<h3>Log ' + (kd === 'row' ? 'rowing' : 'bike ride') + '</h3><label class="f" for="bkMin">Minutes</label><input id="bkMin" type="number" inputmode="numeric" value="' + (b ? b.min : 12) + '"><div class="row" style="margin-top:12px"><button class="ghost" data-act="mclose">Cancel</button><button data-act="savebike">Save ride</button></div>');
        break;
      }
      case 'savebike': {
        const min = parseInt(($('#bkMin') || {}).value, 10); if (!(min > 0 && min < 180)) { toast('Enter the minutes you rode.'); break; }
        S.bikes.push({ date: SS.ymd(todayDate()), min, kind: S.settings.cardio === 'row' ? 'row' : 'bike' }); save(); closeModal(); render(); toast('Logged.'); break;
      }
      case 'cardiosw': { S.settings.cardio = S.settings.cardio === 'row' ? 'bike' : 'row'; save(); render(); break;
      }
      case 'savemeasure': {
        const m = { date: SS.ymd(todayDate()) }; let any = false;
        ['waist', 'shoulders', 'chest', 'arm'].forEach(k => { const v = parseFloat(($('#m_' + k) || {}).value); if (v > 5 && v < 100) { m[k] = v; any = true; } });
        if (!any) { toast('Enter at least one measurement in inches.'); break; }
        S.measures = S.measures.filter(x => x.date !== m.date); S.measures.push(m); save(); render(); toast('Measurements saved.'); break;
      }
      case 'anim': animOn[el.dataset.n] = !animOn[el.dataset.n]; render(); break;
      case 'discard': if (confirm('Discard this session and everything you logged in it?')) { S.draft = null; save(); show('home'); } break;
      case 'finish': finishModal(); break;
      case 'savesession': saveSession(); break;
      case 'addweight': {
        const v = parseFloat(($('#wIn') || {}).value); if (!(v > 50 && v < 700)) { toast('Enter your weight in pounds.'); break; }
        const ymd = SS.ymd(todayDate()); S.weights = S.weights.filter(w => w.date !== ymd); S.weights.push({ date: ymd, lb: v }); save(); render(); toast('Weight saved.'); break;
      }
      case 'export': {
        S.lastBackup = SS.ymd(todayDate()); save();
        const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }), url = URL.createObjectURL(blob), link = document.createElement('a');
        link.href = url; link.download = 'shiftswole-backup-' + S.lastBackup + '.json'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000); render(); break;
      }
      case 'importpick': $('#importFile').click(); break;
      case 'reset': if (confirm('This deletes ALL your sessions, weights and settings from this phone. Export a backup first if you want one.') && prompt('Type RESET to confirm') === 'RESET') { S = blank(); syncPriority(); save(); SS.setOverrides({}); show('home'); toast('All data cleared.'); } break;
    }
  });
  document.addEventListener('input', ev => {
    const t = ev.target, d = S.draft;
    if (t.dataset && t.dataset.in === 'warm' && d) { const e = d.ex[+t.dataset.i]; e.wd = e.wd || []; e.wd[+t.dataset.k] = t.checked; save(); return; }
    if (t.id === 'pkQ' && pk) { pk.q = t.value; const l = $('#pkList'); if (l) l.innerHTML = pickerList(); }
    if (t.dataset && t.dataset.in === 'calreps' && d) { d.ex[+t.dataset.i].cal.cur.reps = t.value; save(); }
    if (t.dataset && t.dataset.in === 'reps' && d) { d.ex[+t.dataset.i].sets[+t.dataset.j].reps = t.value; save(); }
  });
  document.addEventListener('change', ev => {
    const t = ev.target, d = S.draft;
    if (t.id === 'importFile') {
      const f = t.files && t.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const o = JSON.parse(rd.result);
          if (!o || !Array.isArray(o.sessions) || !o.settings) throw new Error('bad');
          if (!confirm('Replace everything on this phone with the backup (' + o.sessions.length + ' sessions)?')) return;
          S = Object.assign(blank(), o); S.measures = S.measures || []; S.excuses = S.excuses || []; S.bikes = S.bikes || []; S.custom = S.custom || []; S.addons = S.addons || {}; S.settings = Object.assign(blank().settings, o.settings); SS.setOverrides(S.overrides); syncPriority(); save(); show('home'); toast('Backup restored.');
        } catch (e) { toast('That file is not a ShiftSwole backup.'); }
      };
      rd.readAsText(f); return;
    }
    if (t.dataset && t.dataset.ready) {
      const ymd = SS.ymd(todayDate()); S.readiness[ymd] = S.readiness[ymd] || {};
      if (t.value === '') delete S.readiness[ymd][t.dataset.ready]; else S.readiness[ymd][t.dataset.ready] = +t.value;
      editCheckin = false; modeOverride = null; save(); render(); return;
    }
    if (t.dataset && t.dataset.in === 'calrir' && d) { d.ex[+t.dataset.i].cal.cur.rir = t.value; save(); }
    if (t && t.dataset && t.dataset.photo) { addPhoto(t.dataset.photo, t.files && t.files[0]); t.value = ''; return; }
    if (t.dataset && t.dataset.in === 'rir' && d) { d.ex[+t.dataset.i].sets[+t.dataset.j].rir = t.value; save(); }
    if (t.dataset && t.dataset.in === 'setting' && d) { d.ex[+t.dataset.i].setting = t.value ? +t.value : null; save(); render(); }
    if (t.dataset && t.dataset.phase) {
      const nv = t.value, was = S.settings.phase || 'build', ymd = SS.ymd(todayDate()); if (nv === was) return;
      if (nv === 'deload') { S.settings.phaseBack = was; S.settings.deloadStart = ymd; } else { delete S.settings.deloadStart; delete S.settings.phaseBack; }
      S.settings.phase = nv; S.settings.phaseSince = ymd; syncPhase(); save(); toast(SS.PHASES[nv].title + ' phase on. The next workout uses it.'); render(); return;
    }
    if (t.dataset && t.dataset.prio) {
      const g = t.dataset.prio; let p = (S.settings.priority || []).slice();
      if (t.checked && p.indexOf(g) < 0) p.push(g); if (!t.checked) p = p.filter(x => x !== g);
      if (p.length < 1) { toast('Pick at least one.'); render(); return; }
      S.settings.priority = p; syncPriority(); save(); toast('Goal updated. Next session uses it.'); return;
    }
    if (t.dataset && t.dataset.set) {
      const k = t.dataset.set, num = ['goalFirst', 'goalLong', 'target', 'minutes'].includes(k);
      S.settings[k] = num ? (+t.value || S.settings[k]) : t.value; if (k === 'equipment' || k === 'minutes' || k === 'bg' || k === 'rigOrder' || k === 'heavy5' || k === 'extraSet') syncPriority(); save(); if (k === 'equipment' || k === 'minutes' || k === 'rigOrder' || k === 'extraSet') render();
    }
  });

  // ---------- boot ----------
  load(); SS.setOverrides(S.overrides); SS.priority = (S.settings.priority && S.settings.priority.length ? S.settings.priority : SS.DEFAULT_PRIORITY).slice();
  if (S.draft && S.draft.date !== SS.ymd(todayDate()) && now().getHours() >= 12) { /* keep draft: user may be finishing a late night session */ }
  syncPriority();
  if (!S.settings.setupDone) { if (S.sessions.length || S.draft) { S.settings.setupDone = true; save(); } }
  show('home');
  if (!S.settings.setupDone) showSetup();
  setInterval(() => { if (screen === 'home' && !document.activeElement.matches('input,select,textarea')) render(); }, 60000);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    const had = !!navigator.serviceWorker.controller; let reloaded = false;
    // When a new version takes over, reload once so you see it right away (never while a workout is in progress).
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded && !S.draft) { reloaded = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').then(r => { r.update(); }).catch(() => { });
  }
  window.__ss = { get state() { return S; }, show, render };
})();
