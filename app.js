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
    settings: { name: '', goalFirst: 240, goalLong: 220, target: 3, cal: SS.NUTRITION_DEFAULTS.cal, pro: SS.NUTRITION_DEFAULTS.pro, water: SS.NUTRITION_DEFAULTS.water },
    readiness: {}, sessions: [], weights: [], overrides: {}, setups: {}, draft: null, lastBackup: null
  });
  let S;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const o = JSON.parse(raw); S = Object.assign(blank(), o); S.settings = Object.assign(blank().settings, o.settings); return; }
    } catch (e) { /* fall through to a blank state */ }
    S = blank();
    try { // carry over what V7 stored
      const g = k => localStorage.getItem(k);
      if (g('cal')) S.settings.cal = +g('cal') || S.settings.cal;
      if (g('pro')) S.settings.pro = +g('pro') || S.settings.pro;
      if (g('water')) S.settings.water = +g('water') || S.settings.water;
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
  function lastKneeAfter(today) {
    const ss = S.sessions.slice().sort((a, b) => b.date.localeCompare(a.date));
    for (const s of ss) if (s.kneeAfter != null && SS.daysBetween(SS.parseYmd(s.date), today) <= 2) return s.kneeAfter >= 1 ? s.kneeAfter : undefined;
    return undefined;
  }
  function ctx() {
    const today = todayDate(), ymd = SS.ymd(today), r = S.readiness[ymd] || {};
    const carried = r.knee == null ? lastKneeAfter(today) : undefined;
    const readiness = Object.assign({}, r, { knee: r.knee != null ? r.knee : carried });
    const d = SS.decide({ date: today, sessions: S.sessions, readiness, target: S.settings.target });
    const mode = modeOverride || d.mode;
    const plan = SS.planSession(mode, S.sessions, d.kneeLimit);
    const done = S.sessions.find(s => s.date === ymd);
    return { today, ymd, r, carried, d, mode, plan, done };
  }

  // ---------- HOME ----------
  function renderHome() {
    const n = now(), c = ctx(), t = SS.typeOf(c.today), run = SS.runInfo(c.today);
    const times = SS.isWorkType(t) ? SS.shiftTimes(c.today, t) : null;
    const cs = SS.currentShift(n), ns = SS.nextShift(n);
    let status = '';
    if (cs) status = 'On shift (' + SS.NAMES[cs.type] + ') until ' + fmtTime(cs.end);
    else if (ns) { const h = (ns.start - n) / 36e5; status = 'Next shift: ' + SS.NAMES[ns.type] + ' ' + (h < 24 ? 'in ' + Math.floor(h) + 'h ' + Math.round((h % 1) * 60) + 'm' : fmtDay(ns.start) + ' ' + fmtTime(ns.start)); }
    const yT = SS.typeOf(SS.addDays(c.today, -1));
    const sleepNote = yT === 'M' && n.getHours() < 15 ? '<div class="banner">Coming off a night shift. Sleep first. This plan is for after you wake up.</div>' : '';
    const noSched = t === 'U' ? '<div class="banner">No schedule is loaded for this date. Use "Change" to set today, or add next year\'s calendar (see README).</div>' : '';
    const blockLine = t === 'U' ? '' : SS.NAMES[t] + (run.len > 1 ? ' · day ' + (run.idx + 1) + ' of ' + run.len : '');
    const weekend = c.today.getDay() === 0 || c.today.getDay() === 6;

    // check-in
    const r = c.r, complete = r.sleep != null && r.energy != null && r.sore != null && r.knee != null;
    let checkin;
    if (complete && !editCheckin) {
      checkin = '<div class="card"><h3>Check-in</h3><div class="note">Sleep ' + r.sleep + 'h · Energy ' + r.energy + '/5 · Soreness ' + r.sore + '/5 · Knee: ' + SS.KNEE_LABELS[r.knee] +
        '</div><button class="ghost" data-act="editcheckin">Edit</button></div>';
    } else {
      checkin = '<div class="card"><h3>Quick check-in (10 seconds)</h3>' +
        '<div class="small">Hours of sleep</div>' + chips('sleep', [['Under 5', 4], ['5', 5], ['6', 6], ['7', 7], ['8+', 8]], r.sleep) +
        '<div class="small">Energy (1 low, 5 great)</div>' + chips('energy', [['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5]], r.energy) +
        '<div class="small">Soreness (1 none, 5 wrecked)</div>' + chips('sore', [['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5]], r.sore) +
        '<div class="small">Knee</div>' + chips('knee', SS.KNEE_LABELS.map((l, i) => [l, i]), r.knee) +
        (c.carried ? '<div class="hint">Knee carried over from your last session: ' + SS.KNEE_LABELS[c.carried] + '</div>' : '') + '</div>';
    }

    // mission
    let mission;
    const m = SS.MODE_INFO[c.mode];
    if (S.draft) {
      mission = '<div class="card mission ' + S.draft.mode + '"><h2>Session in progress</h2><div class="note">' + esc(S.draft.label) + ' · ' + S.draft.mode + '</div><button class="full" data-act="gotrain">Resume</button></div>';
    } else if (c.done) {
      const names = c.done.exercises.map(e => e.name).join(', ');
      mission = '<div class="card mission PUSH"><h2>Done for today</h2><div class="note">' + esc(c.done.workout ? 'Workout ' + c.done.workout : 'Session') + ' · ' + c.done.mode + ' · ' + esc(names) + '</div></div>';
    } else {
      const reasons = '<ul class="reasons">' + c.d.reasons.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
      const switcher = '<div class="small" style="margin-top:8px">Not feeling it? Switch to:</div><div class="chips">' +
        ['PUSH', 'HOLD', 'MIN', 'REST'].filter(x => x !== c.mode).map(x => '<button data-act="mode" data-v="' + x + '">' + SS.MODE_INFO[x].title + '</button>').join('') +
        (modeOverride ? '<button data-act="mode" data-v="">Back to auto</button>' : '') + '</div>';
      if (c.mode === 'REST' || !c.plan) {
        mission = '<div class="card mission REST"><span class="badge m-REST">REST</span><h2 style="margin-top:6px">' + m.title + ' day</h2><div class="note">' + esc(m.blurb) + '</div>' + reasons + switcher + '</div>';
      } else {
        const lines = c.plan.exercises.map(e => {
          const p = SS.prescribe(e.name, c.mode, S.sessions, c.today);
          const sett = p.setting ? p.setting + '/side' : 'find your setting';
          return '<div class="ex-line"><b>' + esc(e.name) + '</b><span>' + sett + ' · ' + e.sets + ' × ' + p.reps + '</span></div>';
        }).join('');
        mission = '<div class="card mission ' + c.mode + '"><span class="badge m-' + c.mode + '">' + c.mode + '</span> <span class="small">' + esc(c.plan.label) + ' · ' + c.plan.exercises.length + ' lifts</span>' +
          '<h2 style="margin-top:6px">Today\'s mission</h2><div class="note">' + esc(m.blurb) + '</div>' + reasons + lines +
          '<button class="full" style="margin-top:10px;background:#fff;color:#111;font-weight:700" data-act="start">Start session</button>' + switcher + '</div>';
      }
    }

    // week strip
    const strip = SS.strip(c.today, 14).map(x => {
      const has = S.sessions.some(s => s.date === x.ymd);
      return '<div class="day ' + (x.ymd === c.ymd ? 'today ' : '') + (x.over ? 'over' : '') + '" data-act="dayedit" data-d="' + x.ymd + '">' + WD[x.date.getDay()] +
        '<div class="n">' + x.date.getDate() + '</div><span class="t t-' + x.type + '">' + (x.type === 'U' ? '?' : x.type) + '</span><div class="dot ' + (has ? '' : 'none') + '"></div></div>';
    }).join('');

    // this week + consistency
    const last7 = S.sessions.filter(s => { const dd = SS.daysBetween(SS.parseYmd(s.date), c.today); return dd >= 0 && dd <= 6; }).length;

    const nut = '<div class="card"><h3>Fuel</h3><div class="note">' + S.settings.cal + ' kcal · ' + S.settings.pro + ' g protein · ' + S.settings.water + ' oz water</div><div class="note">' + esc(SS.mealHint(t, weekend)) + '</div></div>';

    $('#home').innerHTML = '<div class="grid">' +
      '<div class="card wide"><div class="row" style="align-items:flex-start"><div style="flex:2"><div class="small">' + fmtDay(c.today) + '</div><div class="big">' + (t === 'O' ? 'Day off' : t === 'U' ? 'No schedule' : SS.NAMES[t]) + '</div>' +
      '<div class="note">' + esc(blockLine) + (times ? ' · ' + fmtTime(times.start) + ' to ' + fmtTime(times.end) : '') + '</div>' +
      (status ? '<div class="note"><b>' + esc(status) + '</b></div>' : '') +
      '<div class="note">Train: ' + esc(SS.trainWindow(c.today)) + '</div></div><div style="flex:0 0 auto">' + typeChip(t) + '</div></div>' +
      '<button class="ghost" style="margin-top:8px" data-act="dayedit" data-d="' + c.ymd + '">Change today (swap, overtime, vacation)</button></div>' +
      (sleepNote || noSched ? '<div class="wide">' + sleepNote + noSched + '</div>' : '') +
      checkin + mission +
      '<div class="card wide"><h3>Next 14 days</h3><div class="strip">' + strip + '</div><div class="small">Red Mids · Blue Days · Yellow Eves · Gray Off. Tap a day to change it.</div></div>' +
      '<div class="card"><h3>This week</h3><div class="stat">' + last7 + ' / ' + S.settings.target + '</div><div class="small">sessions in the last 7 days</div></div>' + nut +
      backupNag() + '</div>';
  }
  function backupNag() {
    if (!S.sessions.length) return '';
    const last = S.lastBackup ? SS.daysBetween(SS.parseYmd(S.lastBackup), todayDate()) : 999;
    if (last < 14) return '';
    return '<div class="card wide"><h3>Back up your data</h3><div class="note">Your logs live only on this phone. Export a backup so a cleared browser does not wipe them.</div><button data-act="export">Export backup</button></div>';
  }

  // ---------- TRAIN ----------
  function startSession() {
    const c = ctx(); if (!c.plan) return;
    S.draft = {
      date: c.ymd, mode: c.mode, workout: c.plan.workout, label: c.plan.label, ts: Date.now(),
      ex: c.plan.exercises.map(e => {
        const p = SS.prescribe(e.name, c.mode, S.sessions, c.today);
        return { name: e.name, setting: p.setting, reps: p.reps, note: p.note, done: false, sets: Array.from({ length: e.sets }, () => ({ reps: '', rir: '' })) };
      })
    };
    openEx = 0; save(); show('train');
  }
  const getSetup = name => S.setups[name] || SS.EXERCISES[name].setup;
  function renderTrain() {
    const el = $('#train'), d = S.draft;
    if (!d) { el.innerHTML = '<div class="grid"><div class="card"><h2>No session running</h2><div class="note">Start from today\'s mission on Home.</div><button class="full" data-nav="home">Go to Home</button></div></div>'; return; }
    const head = '<div class="pill"><button class="ghost" data-act="rest">Rest timer 75s</button><span id="restLbl" class="small" style="align-self:center;flex:0 0 70px"></span></div>' +
      '<div style="padding:4px 14px"><span class="badge m-' + d.mode + '">' + d.mode + '</span> <b>' + esc(d.label) + '</b></div>';
    const cards = d.ex.map((e, i) => {
      const ex = SS.EXERCISES[e.name], su = getSetup(e.name), open = i === openEx;
      const hist = SS.history(e.name, S.sessions); const last = hist[hist.length - 1];
      const lastTxt = last ? 'Last time: ' + last.setting + '/side → ' + last.sets.map(s => s.reps).join(', ') + ' reps (' + last.date + ')' : 'No history yet.';
      const combo = e.setting ? SS.rodCombo(e.setting) : null;
      const opts = '<option value="">Choose setting</option>' + (function () { let o = ''; for (let v = SS.EQUIPMENT.xceed.min; v <= SS.EQUIPMENT.xceed.max; v += 5) o += '<option value="' + v + '"' + (e.setting === v ? ' selected' : '') + '>' + v + ' per side · ' + (v * 2) + ' lb total</option>'; return o; })();
      const setRows = e.sets.map((s, j) => '<div class="setrow"><span class="small">Set ' + (j + 1) + '</span>' +
        '<input type="number" inputmode="numeric" min="0" max="60" placeholder="Reps (' + esc(e.reps) + ')" value="' + esc(s.reps) + '" data-in="reps" data-i="' + i + '" data-j="' + j + '">' +
        '<select data-in="rir" data-i="' + i + '" data-j="' + j + '"><option value="">Reps left</option>' + ['0', '1', '2', '3', '4'].map(v => '<option value="' + v + '"' + (String(s.rir) === v ? ' selected' : '') + '>' + (v === '0' ? '0 (failure)' : v === '4' ? '4+' : v) + ' left</option>').join('') + '</select></div>').join('');
      return '<div class="ex-card"><div class="ex-head" data-act="exopen" data-i="' + i + '"><div><b>' + esc(e.name) + '</b><div class="tgt">' + (e.setting ? e.setting + '/side' : 'pick setting') + ' · ' + e.sets.length + ' × ' + esc(e.reps) + '</div></div>' + (e.done ? '<span class="ok">✓</span>' : '<span class="small">' + (open ? '▲' : '▼') + '</span>') + '</div>' +
        (open ? '<div class="ex-body">' +
          '<div class="note">Seat ' + esc(su.seat || '?') + ' · ' + esc(su.pulley || 'set your pulley') + ' <button class="ghost" style="padding:4px 10px;min-height:32px" data-act="setup" data-i="' + i + '">edit</button></div>' +
          '<div class="note">' + esc(ex.tips) + '</div><div class="note">' + esc(lastTxt) + '</div><div class="hint">' + esc(e.note) + '</div>' +
          (ex.knee >= 2 ? '<div class="hint">Knee load: moderate. Stop if it gets sore.</div>' : '') +
          '<div class="stepper"><button class="ghost" data-act="step" data-i="' + i + '" data-d="-1">−</button><select data-in="setting" data-i="' + i + '">' + opts + '</select><button class="ghost" data-act="step" data-i="' + i + '" data-d="1">+</button></div>' +
          '<div class="small">' + (combo ? 'Rods each side: ' + combo.join(' + ') + ' (nominal weight)' : 'Rod setting not chosen yet') + '</div>' +
          setRows + '<button class="full" style="margin-top:8px" data-act="exdone" data-i="' + i + '">Done with ' + esc(e.name) + '</button></div>' : '') + '</div>';
    }).join('');
    el.innerHTML = head + cards + '<div class="grid"><div class="row wide"><button class="danger" data-act="discard">Discard</button><button data-act="finish">Finish session</button></div></div>';
  }
  let restEnd = 0, restTimer;
  function startRest(sec) {
    restEnd = Date.now() + sec * 1000; clearInterval(restTimer);
    restTimer = setInterval(() => {
      const left = Math.round((restEnd - Date.now()) / 1000), l = $('#restLbl');
      if (left <= 0) { clearInterval(restTimer); if (l) l.textContent = 'Go!'; try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { } return; }
      if (l) l.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    }, 250);
  }
  function finishModal() {
    modal('<h3>Finish session</h3><div class="small">How is the knee right now?</div><div class="chips">' +
      SS.KNEE_LABELS.map((l, i) => '<button data-act="kneeafter" data-v="' + i + '" id="ka' + i + '">' + l + '</button>').join('') +
      '</div><label class="f">Notes (optional)</label><textarea id="sessNote" rows="2"></textarea><div class="row" style="margin-top:12px"><button class="ghost" data-act="mclose">Back</button><button data-act="savesession">Save session</button></div>');
  }
  let kneeAfter = null;
  function saveSession() {
    const d = S.draft; if (!d) return;
    const exs = d.ex.map(e => ({ name: e.name, setting: e.setting, sets: e.sets.filter(s => +s.reps > 0).map(s => ({ reps: +s.reps, rir: s.rir === '' ? null : +s.rir })) })).filter(e => e.sets.length);
    if (!exs.length) { toast('Log at least one set first, or discard the session.'); return; }
    const before = SS.records(S.sessions).best;
    const sess = { date: d.date, ts: Date.now(), mode: d.mode, workout: d.workout, kneeAfter, note: ($('#sessNote') || {}).value || '', exercises: exs };
    S.sessions.push(sess);
    const after = SS.records(S.sessions).best;
    const prs = Object.keys(after).filter(k => after[k].date === d.date && (!before[k] || after[k].value > before[k].value));
    S.draft = null; kneeAfter = null; save(); closeModal();
    toast(prs.length ? 'Saved. New best: ' + prs.join(', ') : 'Session saved.');
    show('home');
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
  function renderProgress() {
    const today = todayDate(), ws = SS.weightStats(S.weights, today, S.settings.goalFirst);
    let wCard = '<div class="card wide"><h2>Weight</h2>' +
      '<div class="row"><input id="wIn" type="number" inputmode="decimal" step="0.1" placeholder="Today\'s weight (lb)"><button data-act="addweight" style="flex:0 0 90px">Add</button></div>';
    if (ws) {
      const toGoal = (ws.avg7 - S.settings.goalFirst);
      wCard += '<div class="row" style="margin:10px 0"><div><div class="stat">' + ws.avg7.toFixed(1) + '</div><div class="small">7-day average</div></div>' +
        '<div><div class="stat">' + (ws.latest - ws.start >= 0 ? '+' : '') + (ws.latest - ws.start).toFixed(1) + '</div><div class="small">since first weigh-in (' + ws.start + ')</div></div>' +
        '<div><div class="stat">' + (toGoal > 0 ? toGoal.toFixed(1) : '0') + '</div><div class="small">lb to ' + S.settings.goalFirst + '</div></div></div>' +
        '<div class="note">' + esc(ws.advice) + '</div>' + trendSvg(S.weights, S.settings.goalFirst);
    } else wCard += '<div class="note">Weigh in a few mornings a week. Same scale, same conditions.</div>';
    wCard += '</div>';

    // consistency: last 8 blocks of 7 days
    const bars = []; for (let k = 7; k >= 0; k--) {
      const end = SS.addDays(today, -7 * k), start = SS.addDays(end, -6);
      const n = S.sessions.filter(s => { const dd = SS.parseYmd(s.date); return dd >= start && dd <= end; }).length; bars.push(n);
    }
    const mx = Math.max(S.settings.target, ...bars, 1);
    const cons = '<div class="card"><h3>Weekly consistency</h3><div class="bar">' + bars.map(n => '<div class="' + (n >= S.settings.target ? 'hit' : '') + '" style="height:' + Math.max(3, (n / mx) * 100) + '%"><span>' + n + '</span></div>').join('') + '</div><div class="small">Sessions per 7-day block, oldest to newest. Green = target of ' + S.settings.target + ' met.</div></div>';

    // strength
    const rec = SS.records(S.sessions);
    const names = Object.keys(SS.EXERCISES).filter(n => SS.history(n, S.sessions).length);
    const str = '<div class="card"><h3>Strength</h3>' + (names.length ? names.map(n => {
      const h = SS.history(n, S.sessions), last = h[h.length - 1], b = rec.best[n], first = h[0];
      const f = SS.e1rm(first.setting, SS.bestSet(first.sets).reps), l = SS.e1rm(last.setting, SS.bestSet(last.sets).reps);
      const delta = h.length > 1 ? (l - f >= 0 ? '+' : '') + (l - f) : '';
      return '<div class="ex-line"><b>' + esc(n) + '</b><span>Last: ' + last.setting + '/side × ' + last.sets.map(s => s.reps).join(', ') + ' · best index ' + b.value + (delta ? ' (' + delta + ' since start)' : '') + '</span></div>';
    }).join('') + '<div class="small">Index = total rod lb × (1 + reps ÷ 30). Rods are nominal, so use it to compare yourself with yourself.</div>' : '<div class="note">Log a session to see your numbers.</div>') + '</div>';

    // knee
    const ks = S.sessions.filter(s => s.kneeAfter != null).slice(-14);
    const knee = '<div class="card"><h3>Knee after sessions</h3>' + (ks.length ? '<div class="knee-dots">' + ks.map(s => '<div class="kd k' + s.kneeAfter + '" title="' + s.date + '">' + s.date.slice(8) + '</div>').join('') + '</div><div class="small">Green fine · yellow sore · orange swollen · red bad. Two orange dots in a week means cut leg work.</div>' : '<div class="note">Rate your knee when you finish a session.</div>') + '</div>';

    const hist = '<div class="card wide"><h3>History</h3>' + (S.sessions.length ? S.sessions.slice().reverse().slice(0, 20).map(s =>
      '<details><summary>' + s.date + ' · ' + (s.workout ? 'Workout ' + s.workout : 'Session') + ' · ' + s.mode + (s.kneeAfter ? ' · knee ' + SS.KNEE_LABELS[s.kneeAfter].toLowerCase() : '') + '</summary>' +
      s.exercises.map(e => '<div class="note">' + esc(e.name) + ': ' + e.setting + '/side × ' + e.sets.map(x => x.reps).join(', ') + '</div>').join('') + (s.note ? '<div class="small">' + esc(s.note) + '</div>' : '') + '</details>').join('') : '<div class="note">No sessions yet.</div>') + '</div>';
    $('#progress').innerHTML = '<div class="grid">' + wCard + cons + str + knee + hist + '</div>';
  }

  // ---------- SETTINGS ----------
  function renderSettings() {
    const s = S.settings, yrs = SS.coveredYears();
    const ov = Object.keys(S.overrides).sort();
    const inp = (id, label, v, type, extra) => '<label class="f" for="' + id + '">' + label + '</label><input id="' + id + '" data-set="' + id + '" type="' + (type || 'text') + '" value="' + esc(v) + '" ' + (extra || '') + '>';
    $('#settings').innerHTML = '<div class="grid">' +
      '<div class="card"><h2>You</h2>' + inp('name', 'Name', s.name) + inp('goalFirst', 'First goal weight (lb)', s.goalFirst, 'number', 'inputmode="decimal"') + inp('goalLong', 'Long-term goal weight (lb)', s.goalLong, 'number', 'inputmode="decimal"') +
      '<label class="f" for="target">Sessions per week</label><select id="target" data-set="target"><option' + (s.target === 3 ? ' selected' : '') + '>3</option><option' + (s.target === 4 ? ' selected' : '') + '>4</option></select></div>' +
      '<div class="card"><h2>Nutrition targets</h2>' + inp('cal', 'Calories per day', s.cal, 'number', 'inputmode="numeric"') + inp('pro', 'Protein (g)', s.pro, 'number', 'inputmode="numeric"') + inp('water', 'Water (oz)', s.water, 'number', 'inputmode="numeric"') +
      '<div class="small">Start here and let your weight trend tell you whether to adjust.</div></div>' +
      '<div class="card"><h2>Schedule</h2><div class="note">' + esc(SS.SCHEDULE_TEAM || '') + ' Team calendar loaded for ' + (yrs.join(', ') || 'no years') + '.</div>' +
      '<div class="small">Add the next year in schedule-data.js (see README). Manual changes you made:</div>' +
      (ov.length ? ov.map(k => '<div class="note">' + k + ': ' + SS.NAMES[S.overrides[k]] + '</div>').join('') + '<button class="ghost" data-act="clearov">Clear all changes</button>' : '<div class="note">None.</div>') + '</div>' +
      '<div class="card"><h2>Equipment</h2><div class="note">' + SS.EQUIPMENT.xceed.name + '. Rods per side: ' + SS.EQUIPMENT.xceed.rods.join(', ') + ' lb (' + SS.EQUIPMENT.xceed.max + ' per side, ' + SS.EQUIPMENT.xceed.max * 2 + ' total). Steps of 5 per side.</div></div>' +
      '<div class="card wide"><h2>Your data</h2><div class="note">Everything is stored on this phone. Back it up now and then.</div><div class="row"><button data-act="export">Export backup</button><button class="ghost" data-act="importpick">Import backup</button></div>' +
      '<input type="file" id="importFile" accept="application/json,.json" style="display:none"><div class="small" style="margin-top:6px">' + (S.lastBackup ? 'Last backup: ' + S.lastBackup : 'No backup yet.') + '</div>' +
      '<button class="danger full" style="margin-top:10px" data-act="reset">Reset all data</button></div>' +
      '<div class="card wide"><h3>Install on your phone</h3><div class="note">iPhone: Share, then Add to Home Screen. Android: menu, then Install app. It works offline after the first load.</div><div class="small">ShiftSwole V8</div></div></div>';
  }

  // ---------- navigation / rendering ----------
  function show(id) {
    screen = id;
    document.querySelectorAll('.screen').forEach(x => x.classList.toggle('active', x.id === id));
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.nav === id));
    render(); window.scrollTo(0, 0);
  }
  function render() {
    $('#hdrDate').textContent = (S.settings.name ? S.settings.name + ' · ' : '') + fmtDay(todayDate());
    ({ home: renderHome, train: renderTrain, progress: renderProgress, settings: renderSettings })[screen]();
  }

  function dayModal(ymd) {
    const d = SS.parseYmd(ymd), raw = SS.rawType(d) || 'U', cur = SS.typeOf(d);
    modal('<h3>' + fmtDay(d) + '</h3><div class="note">Scheduled: ' + SS.NAMES[raw] + (SS.isOverridden(d) ? ' · changed to ' + SS.NAMES[cur] : '') + '</div><div class="small">Change this day to:</div><div class="chips">' +
      ['D', 'E', 'M', 'O'].map(t => '<button class="' + (cur === t ? 'on' : '') + '" data-act="setday" data-d="' + ymd + '" data-v="' + t + '">' + SS.NAMES[t] + '</button>').join('') +
      '</div><div class="row"><button class="ghost" data-act="setday" data-d="' + ymd + '" data-v="">Back to schedule</button><button class="ghost" data-act="mclose">Close</button></div>');
  }

  // ---------- events ----------
  document.addEventListener('click', ev => {
    const nav = ev.target.closest('[data-nav]'); if (nav) { show(nav.dataset.nav); return; }
    const el = ev.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act, i = +el.dataset.i, d = S.draft;
    if (a === 'mclose-bg') { if (ev.target === el) closeModal(); return; }
    switch (a) {
      case 'mclose': closeModal(); break;
      case 'ready': {
        const ymd = SS.ymd(todayDate()); S.readiness[ymd] = S.readiness[ymd] || {};
        S.readiness[ymd][el.dataset.f] = +el.dataset.v; editCheckin = false; modeOverride = null; save(); render(); break;
      }
      case 'editcheckin': editCheckin = true; render(); break;
      case 'mode': modeOverride = el.dataset.v || null; render(); break;
      case 'start': startSession(); break;
      case 'gotrain': show('train'); break;
      case 'dayedit': dayModal(el.dataset.d); break;
      case 'setday': {
        const day = SS.parseYmd(el.dataset.d), v = el.dataset.v;
        if (!v || v === SS.rawType(day)) delete S.overrides[el.dataset.d]; else S.overrides[el.dataset.d] = v;
        SS.setOverrides(S.overrides); modeOverride = null; save(); closeModal(); render(); break;
      }
      case 'clearov': if (confirm('Clear every manual schedule change?')) { S.overrides = {}; SS.setOverrides({}); save(); render(); } break;
      case 'exopen': openEx = (openEx === i ? -1 : i); render(); break;
      case 'exdone': d.ex[i].done = true; openEx = d.ex.findIndex(e => !e.done); save(); startRest(75); render(); break;
      case 'step': { const e = d.ex[i]; e.setting = SS.stepSetting(e.setting, +el.dataset.d); save(); render(); break; }
      case 'setup': {
        const name = d.ex[i].name, cur = getSetup(name);
        const seat = prompt('Seat setting for ' + name, cur.seat || ''); if (seat === null) break;
        const pulley = prompt('Pulley / attachment for ' + name, cur.pulley || ''); if (pulley === null) break;
        S.setups[name] = { seat, pulley }; save(); render(); break;
      }
      case 'rest': startRest(75); break;
      case 'discard': if (confirm('Discard this session and everything you logged in it?')) { S.draft = null; save(); show('home'); } break;
      case 'finish': kneeAfter = null; finishModal(); break;
      case 'kneeafter': kneeAfter = +el.dataset.v; document.querySelectorAll('[data-act=kneeafter]').forEach(b => b.classList.toggle('on', b === el)); break;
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
      case 'reset': if (confirm('This deletes ALL your sessions, weights and settings from this phone. Export a backup first if you want one.') && prompt('Type RESET to confirm') === 'RESET') { S = blank(); save(); SS.setOverrides({}); show('home'); toast('All data cleared.'); } break;
    }
  });
  document.addEventListener('input', ev => {
    const t = ev.target, d = S.draft;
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
          S = Object.assign(blank(), o); S.settings = Object.assign(blank().settings, o.settings); SS.setOverrides(S.overrides); save(); show('home'); toast('Backup restored.');
        } catch (e) { toast('That file is not a ShiftSwole backup.'); }
      };
      rd.readAsText(f); return;
    }
    if (t.dataset && t.dataset.in === 'rir' && d) { d.ex[+t.dataset.i].sets[+t.dataset.j].rir = t.value; save(); }
    if (t.dataset && t.dataset.in === 'setting' && d) { d.ex[+t.dataset.i].setting = t.value ? +t.value : null; save(); render(); }
    if (t.dataset && t.dataset.set) {
      const k = t.dataset.set, num = ['goalFirst', 'goalLong', 'target', 'cal', 'pro', 'water'].includes(k);
      S.settings[k] = num ? (+t.value || S.settings[k]) : t.value; save();
    }
  });

  // ---------- boot ----------
  load(); SS.setOverrides(S.overrides);
  if (S.draft && S.draft.date !== SS.ymd(todayDate()) && now().getHours() >= 12) { /* keep draft: user may be finishing a late night session */ }
  show('home');
  setInterval(() => { if (screen === 'home' && !document.activeElement.matches('input,select,textarea')) render(); }, 60000);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
  window.__ss = { get state() { return S; }, show, render };
})();
