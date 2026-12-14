// animations.js: small schematic stick-figure loops for each exercise. Optional: shown only when you tap "Show animation".
// These are simplified drawings of the motion and where the cable pulls from, not a picture of the real machine parts.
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
  };
  const L = (a, b, t) => a + (b - a) * t, LP = (p, q, t) => [L(p[0], q[0], t), L(p[1], q[1], t)];
  const ln = (a, b, c) => '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" class="' + c + '"/>';
  // t in 0..1: 0 = start pose, 1 = finish pose
  SS.animFor = n => SS.ANIM[n] || (SS.ANIM_ALIAS && SS.ANIM[SS.ANIM_ALIAS[n]]) || null;
  SS.animSvg = (name, t) => {
    const s = SS.animFor(name); if (!s) return '';
    let out = '';
    if (s.front) {
      const sh = [100, 46], hip = [100, 90], k1 = [88, 120], f1 = [86, 148], k2 = [112, 120], f2 = [114, 148];
      out += ln([20, 150], [180, 150], 'aground');
      (s.P || []).forEach(p => { out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" class="apulley"/>'; });
      out += ln(sh, hip, 'abody') + ln(hip, k1, 'abody') + ln(k1, f1, 'abody') + ln(hip, k2, 'abody') + ln(k2, f2, 'abody') + '<circle cx="100" cy="30" r="10" class="ahead"/>' + ln([86, 46], [114, 46], 'abody');
      s.A.arms.forEach((a, i) => {
        const e = LP(a[0], s.B.arms[i][0], t), h = LP(a[1], s.B.arms[i][1], t), root = i ? [114, 46] : [86, 46];
        out += ln(root, e, 'aarm') + ln(e, h, 'aarm') + (s.P ? ln(h, s.P[i], 'acable') : '');
      });
      return out;
    }
    const b = s.body, pick = k => LP(s.A[k] || b[k], s.B[k] || b[k], t);
    const sh = pick('sh'), hip = b.hip, knee = pick('knee'), foot = pick('foot');
    out += ln([10, 150], [190, 150], 'aground');
    if (b.seat) out += '<rect x="' + (hip[0] - 20) + '" y="' + (hip[1] + 4) + '" width="40" height="6" rx="2" class="aseat"/><rect x="' + (hip[0] - 22) + '" y="' + (hip[1] - 44) + '" width="5" height="50" rx="2" class="aseat"/>';
    if (s.P) out += '<circle cx="' + s.P[0] + '" cy="' + s.P[1] + '" r="4" class="apulley"/>';
    const dx = sh[0] - hip[0], dy = sh[1] - hip[1], d = Math.hypot(dx, dy) || 1, head = [sh[0] + dx / d * 14, sh[1] + dy / d * 14];
    out += ln(hip, sh, 'abody') + ln(hip, knee, 'abody') + ln(knee, foot, 'abody') + '<circle cx="' + head[0].toFixed(1) + '" cy="' + head[1].toFixed(1) + '" r="9" class="ahead"/>';
    (s.extra || []).forEach(p => { out += ln(p[0], p[1], 'aarm'); });
    s.A.arms.forEach((a, i) => {
      const e = LP(a[0], s.B.arms[i][0], t), h = LP(a[1], s.B.arms[i][1], t);
      out += ln(sh, e, 'aarm') + ln(e, h, 'aarm') + (s.P ? ln(h, s.P, 'acable') : '');
    });
    return out;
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
    });
  };
  SS.animStart = () => { if (!timer) { t0 = Date.now(); timer = setInterval(SS.animTick, 50); } SS.animTick(); };
})();
