// animations.js: illustrated figure loops for each exercise with the working muscles lit up. Optional: shown only when you tap "Show animation".
// Orange = main muscle, amber = helper muscles. These are simplified drawings of the motion and where the cable pulls from, not a picture of the real machine parts.
window.SS = window.SS || {};
(function () {
  const mir = a => a.map(([e, h]) => [[200 - e[0], e[1]], [200 - h[0], h[1]]]);
  const STAND = { sh: [90, 42], hip: [90, 82], knee: [90, 116], foot: [90, 148] };
  const HINGE = { sh: [106, 48], hip: [88, 84], knee: [90, 116], foot: [90, 148] };
  const SEAT = { sh: [76, 58], hip: [76, 100], knee: [110, 100], foot: [110, 148], seat: true };
  const FLOOR = { sh: [58, 94], hip: [58, 138], knee: [92, 122], foot: [112, 146] };
  SS.ANIM = {
    'Reverse Fly':  { front: true, P: null, A: { arms: [[[90, 58], [97, 66]], [[110, 58], [103, 66]]] }, B: { arms: [[[64, 48], [42, 58]], [[136, 48], [158, 58]]] }, cue: ['Arms in front, slight bend', 'Open out wide, squeeze'] },
    'Lat Pulldown': { body: SEAT, P: [92, 4], A: { arms: [[[88, 34], [96, 8]]] }, B: { arms: [[[78, 86], [98, 62]]] }, cue: ['Arms up', 'Elbows to sides'] },
    'Seated Row':   { body: FLOOR, P: [188, 112], A: { arms: [[[90, 108], [116, 110]]] }, B: { arms: [[[46, 112], [84, 106]]] }, cue: ['Arms forward', 'Elbows back'] },
    'Bench Press':  { body: SEAT, P: [2, 62], A: { arms: [[[66, 74], [92, 62]]] }, B: { arms: [[[110, 64], [136, 62]]] }, cue: ['Hands at chest', 'Press forward'] },
    'Incline Bench Press': { body: SEAT, P: [2, 50], A: { arms: [[[68, 68], [94, 50]]] }, B: { arms: [[[108, 52], [132, 40]]] }, cue: ['Hands at chest', 'Press forward and up'] },
    'Chest Fly':    { body: SEAT, P: [2, 62], A: { arms: [[[84, 66], [100, 62]]] }, B: { arms: [[[118, 64], [138, 62]]] }, cue: ['Arms wide', 'Hands together'] },
    'Seated Shoulder Press': { body: SEAT, P: [2, 62], A: { arms: [[[64, 74], [92, 54]]] }, B: { arms: [[[82, 34], [88, 8]]] }, cue: ['Hands at shoulders', 'Press overhead'] },
    'Lateral Raise': { front: true, P: [[62, 148], [138, 148]], A: { arms: [[[84, 68], [80, 90]], [[116, 68], [120, 90]]] }, B: { arms: [[[66, 50], [44, 48]], [[134, 50], [156, 48]]] }, cue: ['Arms at sides', 'Raise to shoulder height'] },
    'Bicep Curl':   { body: STAND, P: [120, 148], A: { arms: [[[94, 84], [112, 112]]] }, B: { arms: [[[96, 84], [112, 54]]] }, cue: ['Arms down', 'Curl up, elbows still'] },
    'Hammer Curl':  { body: STAND, P: [120, 148], A: { arms: [[[94, 84], [112, 112]]] }, B: { arms: [[[96, 84], [112, 54]]] }, cue: ['Arms down', 'Curl up, palms in'] },
    'Triceps Pushdown': { body: HINGE, P: [140, 4], A: { arms: [[[100, 82], [124, 72]]] }, B: { arms: [[[100, 82], [104, 118]]] }, cue: ['Elbows bent 90', 'Straighten down'] },
    'Triceps Extension': { body: STAND, P: [4, 120], A: { arms: [[[100, 20], [84, 30]]] }, B: { arms: [[[100, 20], [104, -6]]] }, cue: ['Hands behind head', 'Straighten overhead'] },
    'Ab Crunch':    { body: SEAT, P: [58, 4], A: { sh: [76, 58], arms: [[[92, 70], [80, 62]]] }, B: { sh: [96, 76], arms: [[[110, 84], [98, 80]]] }, cue: ['Sit tall', 'Curl ribs to pelvis'] },
    'Standing Hip Extension': { body: STAND, P: null, A: { arms: [[[110, 56], [126, 64]]], knee: [92, 116], foot: [92, 148] }, B: { arms: [[[110, 56], [126, 64]]], knee: [82, 114], foot: [60, 134] }, cue: ['Leg under you', 'Leg back, squeeze glute'] },
    'Leg Extension': { body: SEAT, P: null, A: { arms: [[[90, 80], [100, 98]]], foot: [112, 136] }, B: { arms: [[[90, 80], [100, 98]]], foot: [152, 100] }, cue: ['Knee bent', 'Straighten the leg'] },
    'Bird Dog':     { body: { sh: [122, 100], hip: [70, 100], knee: [70, 142], foot: [48, 146] }, P: null, A: { arms: [[[122, 122], [122, 142]]], knee: [70, 142], foot: [48, 146] }, B: { arms: [[[146, 98], [176, 100]]], knee: [40, 104], foot: [10, 102] }, cue: ['Hands and knees', 'Opposite arm and leg out'], extra: [[[122, 100], [122, 142]], [[70, 100], [70, 142]]] }
    ,'Squat': { body: STAND, P: null, A: { arms: [[[98, 58], [106, 46]]] }, B: { sh: [92, 64], hip: [76, 102], knee: [108, 108], foot: [92, 148], arms: [[[110, 78], [114, 66]]] }, cue: ['Stand tall', 'Sit back and down, then stand'] },
    'Stiff Leg Dead Lift': { body: STAND, P: null, A: { arms: [[[93, 66], [95, 92]]] }, B: { sh: [118, 66], hip: [80, 84], knee: [88, 116], arms: [[[120, 88], [118, 112]]] }, cue: ['Stand tall, hands at thighs', 'Hinge at the hips, back flat'] },
    'Calf Raise': { body: STAND, P: null, A: { arms: [[[93, 64], [96, 88]]] }, B: { sh: [90, 36], hip: [90, 76], knee: [90, 110], foot: [90, 142], tilt: 28, arms: [[[93, 58], [96, 82]]] }, cue: ['Heels down', 'Rise onto your toes'] }
  };
  // Which muscles each lift works. main = lit orange, help = lit amber.
  const M = (main, help) => ({ main: main, help: help || [] });
  SS.ANIM_MUSCLES = {
    'Reverse Fly': M([['rdelts', 'Rear delts']], [['midback', 'Mid back'], ['traps', 'Traps']]),
    'Lat Pulldown': M([['lats', 'Lats']], [['biceps', 'Biceps'], ['midback', 'Mid back']]),
    'Seated Row': M([['midback', 'Mid back']], [['lats', 'Lats'], ['biceps', 'Biceps'], ['rdelts', 'Rear delts']]),
    'Bench Press': M([['pecs', 'Chest']], [['triceps', 'Triceps'], ['delts', 'Front delts']]),
    'Incline Bench Press': M([['pecs', 'Upper chest']], [['delts', 'Front delts'], ['triceps', 'Triceps']]),
    'Chest Fly': M([['pecs', 'Chest']], [['delts', 'Front delts']]),
    'Seated Shoulder Press': M([['delts', 'Shoulders']], [['triceps', 'Triceps'], ['traps', 'Traps']]),
    'Lateral Raise': M([['delts', 'Side delts']], [['traps', 'Upper traps']]),
    'Bicep Curl': M([['biceps', 'Biceps']], [['forearm', 'Forearms']]),
    'Hammer Curl': M([['biceps', 'Biceps and brachialis']], [['forearm', 'Forearms']]),
    'Triceps Pushdown': M([['triceps', 'Triceps']]),
    'Triceps Extension': M([['triceps', 'Triceps']]),
    'Ab Crunch': M([['abs', 'Abs']]),
    'Standing Hip Extension': M([['glutes', 'Glutes']], [['hams', 'Hamstrings']]),
    'Leg Extension': M([['quads', 'Quads']]),
    'Bird Dog': M([['lowback', 'Lower back']], [['glutes', 'Glutes'], ['delts', 'Shoulders']]),
    'Squat': M([['quads', 'Quads'], ['glutes', 'Glutes']], [['hams', 'Hamstrings'], ['abs', 'Core']]),
    'Stiff Leg Dead Lift': M([['hams', 'Hamstrings'], ['glutes', 'Glutes']], [['lowback', 'Lower back']]),
    'Calf Raise': M([['calves', 'Calves']])
  };
  const EXTRA_ALIAS = { 'Goblet Squat': 'Squat', 'Dumbbell Romanian Deadlift': 'Stiff Leg Dead Lift', 'Dumbbell Calf Raise': 'Calf Raise', 'Calf Raise Machine (Gym)': 'Calf Raise' };
  const aliasOf = n => (SS.ANIM_ALIAS && SS.ANIM_ALIAS[n]) || EXTRA_ALIAS[n] || n;
  SS.animFor = n => SS.ANIM[n] || SS.ANIM[aliasOf(n)] || null;
  SS.animMuscles = n => { const m = SS.ANIM_MUSCLES[aliasOf(n)] || SS.ANIM_MUSCLES[n]; if (!m) return ''; const nm = a => a.map(x => x[1]).join(', ');
    return '<span class="mm main">● ' + nm(m.main) + '</span>' + (m.help.length ? ' <span class="mm help">● helps: ' + nm(m.help) + '</span>' : ''); };

  // ---------- drawing ----------
  const L = (a, b, t) => a + (b - a) * t, LP = (p, q, t) => [L(p[0], q[0], t), L(p[1], q[1], t)];
  const f1 = v => v.toFixed(1), pt = p => f1(p[0]) + ',' + f1(p[1]);
  const add = (p, q, k) => [p[0] + q[0] * (k == null ? 1 : k), p[1] + q[1] * (k == null ? 1 : k)], sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const unit = v => { const d = Math.hypot(v[0], v[1]) || 1; return [v[0] / d, v[1] / d]; }, dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const SK = '#a3aec2', SKF = '#6b778f', HI = '#d6deec', SHORTS = '#2f3a52', SHOE = '#2d3850', HAIR = '#3a4357', ORG = '#ff6a3d', AMB = '#ffc24d';
  const DEFS = '<defs><radialGradient id="gaO"><stop offset="0" stop-color="' + ORG + '" stop-opacity=".95"/><stop offset="1" stop-color="' + ORG + '" stop-opacity="0"/></radialGradient><radialGradient id="gaA"><stop offset="0" stop-color="' + AMB + '" stop-opacity=".95"/><stop offset="1" stop-color="' + AMB + '" stop-opacity="0"/></radialGradient></defs>';
  function cap(p, q, r1, r2, fill, hi) {
    const d = unit(sub(q, p)), nx = -d[1], ny = d[0];
    let s = '<polygon points="' + pt([p[0] + nx * r1, p[1] + ny * r1]) + ' ' + pt([q[0] + nx * r2, q[1] + ny * r2]) + ' ' + pt([q[0] - nx * r2, q[1] - ny * r2]) + ' ' + pt([p[0] - nx * r1, p[1] - ny * r1]) + '" fill="' + fill + '"/>' +
      '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + r1 + '" fill="' + fill + '"/><circle cx="' + f1(q[0]) + '" cy="' + f1(q[1]) + '" r="' + r2 + '" fill="' + fill + '"/>';
    if (hi) s += '<polygon points="' + pt([p[0] + nx * r1 * .38, p[1] + ny * r1 * .38]) + ' ' + pt([q[0] + nx * r2 * .38, q[1] + ny * r2 * .38]) + ' ' + pt([q[0] + nx * r2 * .85, q[1] + ny * r2 * .85]) + ' ' + pt([p[0] + nx * r1 * .85, p[1] + ny * r1 * .85]) + '" fill="' + hi + '" opacity=".4"/>';
    return s;
  }
  const ell = (c, rx, ry, deg, fill, op) => '<ellipse cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" transform="rotate(' + f1(deg) + ' ' + f1(c[0]) + ' ' + f1(c[1]) + ')" fill="' + fill + '" opacity="' + f1(op) + '"/>';
  function glow(z, main, e) {
    const o = main ? .4 + .55 * e : .2 + .3 * e, g = main ? 'gaO' : 'gaA', col = main ? ORG : AMB, k = 1 + (main ? .18 : .08) * e;
    return ell(z.c, z.rx * 1.9 * k, z.ry * 1.6 * k, z.deg, 'url(#' + g + ')', o) + ell(z.c, z.rx * k, z.ry * k, z.deg, col, o * .9);
  }
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI - 90, nF = (a, b) => { const d = unit(sub(b, a)); return [d[1], -d[0]]; };
  // Where each muscle sits on the figure this frame.
  function zone(id, J) {
    const T = (t, off) => add(add(J.hip, J.u, J.L * t), J.fwd, off), td = ang(J.hip, J.sh), seg = (a, b) => dist(a, b);
    switch (id) {
      case 'delts': return { c: J.sh, rx: 6, ry: 7, deg: 0 };
      case 'rdelts': return { c: add(J.sh, J.fwd, -4), rx: 4.5, ry: 6.5, deg: td };
      case 'traps': return { c: add(add(J.sh, J.u, 3.5), J.fwd, -2), rx: 4, ry: 5.5, deg: td };
      case 'pecs': return { c: T(.76, 7.4), rx: 4.8, ry: 7.6, deg: td };
      case 'lats': return { c: T(.6, -7.2), rx: 4.4, ry: 10.5, deg: td };
      case 'midback': return { c: T(.78, -7.2), rx: 4.4, ry: 7, deg: td };
      case 'lowback': return { c: T(.3, -7), rx: 4.4, ry: Math.min(9, J.L * .26), deg: td };
      case 'abs': return { c: T(.44, 7.4), rx: 4.2, ry: Math.min(9.5, J.L * .27), deg: td };
      case 'biceps': return { c: add(LP(J.sh, J.el, .5), nF(J.sh, J.el), 2.8), rx: 3.7, ry: Math.min(11, seg(J.sh, J.el) * .3), deg: ang(J.sh, J.el) };
      case 'triceps': return { c: add(LP(J.sh, J.el, .5), nF(J.sh, J.el), -2.8), rx: 3.7, ry: Math.min(11, seg(J.sh, J.el) * .3), deg: ang(J.sh, J.el) };
      case 'forearm': return { c: LP(J.el, J.hand, .42), rx: 3.2, ry: Math.min(9, seg(J.el, J.hand) * .3), deg: ang(J.el, J.hand) };
      case 'glutes': return { c: add(J.hip, J.fwd, -5.5), rx: 7.4, ry: 8, deg: 0 };
      case 'quads': return { c: add(LP(J.hip, J.knee, .5), nF(J.hip, J.knee), 3.4), rx: 4.4, ry: seg(J.hip, J.knee) * .36, deg: ang(J.hip, J.knee) };
      case 'hams': return { c: add(LP(J.hip, J.knee, .5), nF(J.hip, J.knee), -3.4), rx: 4.4, ry: seg(J.hip, J.knee) * .36, deg: ang(J.hip, J.knee) };
      case 'calves': return { c: add(LP(J.knee, J.foot, .32), nF(J.knee, J.foot), -3.4), rx: 3.6, ry: seg(J.knee, J.foot) * .22, deg: ang(J.knee, J.foot) };
    }
    return null;
  }
  function shoe(ankle, tilt, air, shin) {
    let rot = 0; if (air) { const d = unit(sub(shin[1], shin[0])), v = [d[1], -d[0]]; rot = Math.atan2(v[1], v[0]) * 180 / Math.PI; }
    return '<g transform="translate(' + f1(ankle[0]) + ' ' + f1(ankle[1]) + ') rotate(' + f1(rot) + ') rotate(' + f1(tilt) + ' 14 2)"><path d="M-6 2 L14 2 Q17 2 16 -1 L12 -4 L3 -5 L2 -2 L-5 -3z" fill="' + SHOE + '"/><path d="M-6 2 L16 2" stroke="#8c97ad" stroke-width="1.2" opacity=".6"/></g>';
  }
  function musclesFor(name, J, e) {
    const m = SS.ANIM_MUSCLES[aliasOf(name)] || SS.ANIM_MUSCLES[name]; if (!m) return '';
    let o = ''; m.help.forEach(x => { const z = zone(x[0], J); if (z) o += glow(z, false, e); });
    m.main.forEach(x => { const z = zone(x[0], J); if (z) o += glow(z, true, e); }); return o;
  }
  // t in 0..1: 0 = start pose, 1 = finish pose
  SS.animSvg = (name, t) => {
    const s = SS.animFor(name); if (!s) return '';
    let out = DEFS + '<ellipse cx="100" cy="151" rx="46" ry="4" fill="#000" opacity=".35"/><rect x="8" y="150" width="184" height="3" rx="1.5" fill="#3a4658"/>';
    if (s.front) {
      const shL = [86, 46], shR = [114, 46], arms = s.A.arms.map((a, i) => { const e = LP(a[0], s.B.arms[i][0], t), h = LP(a[1], s.B.arms[i][1], t); return { e: e, h: h, sh: i ? shR : shL }; });
      out += cap([92, 90], [88, 120], 8.5, 6, SK, HI) + cap([88, 120], [86, 148], 5.6, 4, SK, HI) + cap([108, 90], [112, 120], 8.5, 6, SK, HI) + cap([112, 120], [114, 148], 5.6, 4, SK, HI);
      out += '<path d="M80 150 q2 -6 8 -6 l8 0 q2 4 -2 6z" fill="' + SHOE + '"/><path d="M120 150 q-2 -6 -8 -6 l-8 0 q-2 4 2 6z" fill="' + SHOE + '"/>';
      out += '<path d="M80 84 L120 84 L122 104 L100 100 L78 104z" fill="' + SHORTS + '"/>';
      out += '<path d="M79 46 Q100 40 121 46 Q118 70 113 88 L87 88 Q82 70 79 46z" fill="' + SK + '"/><path d="M100 48 L100 88" stroke="#7d899f" stroke-width="1.2" opacity=".6"/><path d="M84 56 Q92 62 100 58 Q108 62 116 56" stroke="#7d899f" stroke-width="1.2" fill="none" opacity=".6"/>';
      out += cap([100, 44], [100, 38], 5, 4.4, SK) + '<circle cx="100" cy="29" r="9.8" fill="' + SK + '"/><path d="M90.2 28 A9.8 9.8 0 0 1 109.8 28 Q100 21 90.2 28z" fill="' + HAIR + '"/>';
      arms.forEach(a => { out += cap(a.sh, a.e, 5.8, 4.8, SK, HI) + cap(a.e, a.h, 4.8, 3.6, SK, HI) + '<circle cx="' + f1(a.h[0]) + '" cy="' + f1(a.h[1]) + '" r="4.6" fill="' + SK + '"/>'; });
      const m = SS.ANIM_MUSCLES[aliasOf(name)] || SS.ANIM_MUSCLES[name], FZ = {
        delts: [{ c: [84, 47], rx: 6.2, ry: 6.8, deg: 0 }, { c: [116, 47], rx: 6.2, ry: 6.8, deg: 0 }], rdelts: [{ c: [84, 47], rx: 6.2, ry: 6.8, deg: 0 }, { c: [116, 47], rx: 6.2, ry: 6.8, deg: 0 }],
        traps: [{ c: [100, 42], rx: 9, ry: 3.6, deg: 0 }], midback: [{ c: [93, 58], rx: 4.2, ry: 7, deg: 0 }, { c: [107, 58], rx: 4.2, ry: 7, deg: 0 }]
      };
      if (m) { m.help.forEach(x => (FZ[x[0]] || []).forEach(z => { out += glow(z, false, t); })); m.main.forEach(x => (FZ[x[0]] || []).forEach(z => { out += glow(z, true, t); })); }
      return out;
    }
    const b = s.body, pick = k => LP(s.A[k] || b[k], s.B[k] || b[k], t);
    const sh = pick('sh'), hip = pick('hip'), knee = pick('knee'), foot = pick('foot'), tilt = L(s.A.tilt || 0, s.B.tilt || 0, t);
    const u = unit(sub(sh, hip)), fwd = [-u[1], u[0]], Ln = dist(sh, hip);
    const arms = s.A.arms.map((a, i) => ({ e: LP(a[0], s.B.arms[i][0], t), h: LP(a[1], s.B.arms[i][1], t) }));
    const air = foot[1] < 144 && !tilt;
    if (b.seat) out += '<rect x="' + f1(hip[0] - 21) + '" y="' + f1(hip[1] + 8) + '" width="42" height="7" rx="3" fill="#46526a"/><rect x="' + f1(hip[0] - 25) + '" y="' + f1(hip[1] - 44) + '" width="7" height="58" rx="3" fill="#46526a"/><rect x="' + f1(hip[0] - 3) + '" y="' + f1(hip[1] + 15) + '" width="6" height="' + f1(150 - hip[1] - 15) + '" fill="#3a4556"/>';
    if (s.P) out += '<circle cx="' + s.P[0] + '" cy="' + s.P[1] + '" r="4" fill="#ffd54f"/>';
    // far side: other arm and leg a little behind, darker (gives depth)
    const off = [-3.4, 1];
    arms.forEach(a => { out += cap(add(sh, off), add(a.e, off), 5.4, 4.4, SKF) + cap(add(a.e, off), add(a.h, off), 4.4, 3.4, SKF); });
    (s.extra || []).forEach(p => { out += cap(p[0], p[1], 5, 4, SKF); });
    if (!b.seat) { out += cap(add(hip, off), add(knee, off), 8.4, 6, SKF) + cap(add(knee, off), add(foot, off), 5.6, 4, SKF) + shoe(add(foot, off), tilt, air, [knee, foot]); }
    // near leg
    out += cap(hip, knee, 9, 6.4, SK, HI) + cap(knee, foot, 5.8, 4.2, SK, HI) + shoe(foot, tilt, air, [knee, foot]);
    // shorts and torso
    out += cap(hip, add(hip, sub(knee, hip), .4), 9.8, 8.4, SHORTS) + cap(hip, add(hip, u, 8), 9.6, 9.4, SHORTS);
    const st = [[0, 9, 9], [.35, 8, 8.6], [.7, 9.6, 11.6], [1, 7.6, 8.6]], back = st.map(r => add(add(hip, u, Ln * r[0]), fwd, -r[1])), front = st.map(r => add(add(hip, u, Ln * r[0]), fwd, r[2])).reverse();
    out += '<polygon points="' + back.concat(front).map(pt).join(' ') + '" fill="' + SK + '" stroke="' + SK + '" stroke-width="3" stroke-linejoin="round"/>';
    out += '<polygon points="' + st.map(r => pt(add(add(hip, u, Ln * r[0]), fwd, r[2] * .35))).concat(st.slice().reverse().map(r => pt(add(add(hip, u, Ln * r[0]), fwd, r[2] * .95)))).join(' ') + '" fill="' + HI + '" opacity=".3"/>';
    // neck, head
    const head = add(sh, u, 16);
    out += cap(add(sh, u, 2), add(sh, u, 10), 4.4, 4, SK) + '<circle cx="' + f1(head[0]) + '" cy="' + f1(head[1]) + '" r="9.5" fill="' + SK + '"/><circle cx="' + f1(head[0] + 9) + '" cy="' + f1(head[1] + 2) + '" r="2.3" fill="' + SK + '"/><path d="M' + f1(head[0] - 9.5) + ' ' + f1(head[1] - 1) + ' A9.5 9.5 0 0 1 ' + f1(head[0] + 9.5) + ' ' + f1(head[1] - 1) + ' Q' + f1(head[0]) + ' ' + f1(head[1] - 8) + ' ' + f1(head[0] - 9.5) + ' ' + f1(head[1] - 1) + 'z" fill="' + HAIR + '"/>';
    // near arm, hands, cable
    arms.forEach(a => {
      out += cap(sh, a.e, 5.8, 4.8, SK, HI) + cap(a.e, a.h, 4.8, 3.6, SK, HI) + '<circle cx="' + f1(a.h[0]) + '" cy="' + f1(a.h[1]) + '" r="4.6" fill="' + SK + '"/>';
      if (s.P) out += '<line x1="' + f1(a.h[0]) + '" y1="' + f1(a.h[1]) + '" x2="' + s.P[0] + '" y2="' + s.P[1] + '" stroke="#ffd54f" stroke-width="1.4" stroke-dasharray="4 3"/>';
    });
    const J = { sh: sh, hip: hip, knee: knee, foot: foot, u: u, fwd: fwd, L: Ln, el: arms[0] ? arms[0].e : sh, hand: arms[0] ? arms[0].h : sh };
    return out + musclesFor(name, J, t);
  };
  // Run the animation on every .animbox on screen; one timer for the whole page.
  let timer = null, t0 = 0;
  SS.animTick = () => {
    const boxes = document.querySelectorAll('.animbox[data-n]');
    if (!boxes.length) { clearInterval(timer); timer = null; return; }
    const phase = ((Date.now() - t0) % 3600) / 3600, t = phase < .5 ? phase * 2 : (1 - phase) * 2, e = .5 - Math.cos(Math.PI * t) / 2;
    boxes.forEach(bx => {
      const svg = bx.querySelector('svg'); if (!svg) return;
      svg.innerHTML = SS.animSvg(bx.dataset.n, e);
      const c = bx.querySelector('.acue'); if (c) c.textContent = SS.animFor(bx.dataset.n).cue[e < .5 ? 0 : 1];
      const m = bx.querySelector('.amus'); if (m && !m.dataset.d) { m.innerHTML = SS.animMuscles(bx.dataset.n); m.dataset.d = '1'; }
    });
  };
  SS.animStart = () => { if (!timer) { t0 = Date.now(); timer = setInterval(SS.animTick, 50); } SS.animTick(); };
})();
