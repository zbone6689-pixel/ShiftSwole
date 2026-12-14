// exercise-database.js
// Every exercise carries what the coach needs to decide things:
//   range  = rep range for double progression (hit the top on every set, then add resistance)
//   focus  = true for the lifts that build your priorities: arms, shoulders, back and back stability
//   knee   = how much it loads the knee, 0 none / 1 low / 2 moderate / 3 high
//   setup  = seat / pulley cues (you can edit these in the app; edits are saved on your phone)
//   bodyweight = no rod setting, just reps
window.SS = window.SS || {};
SS.EXERCISES = {
  'Bench Press':            { group: 'chest',     kind: 'compound',  range: [8, 12],  knee: 0, setup: { seat: '1', pulley: 'Bench Setup' }, tips: 'Chest up, shoulders back' },
  'Incline Bench Press':    { group: 'chest',     kind: 'compound',  range: [8, 12],  knee: 0, setup: { seat: '', pulley: '' }, tips: 'Shoulder blades pinned, press up and slightly back' },
  'Chest Fly':              { group: 'chest',     kind: 'isolation', range: [12, 15], knee: 0, setup: { seat: '1', pulley: 'Fly Setup' }, tips: 'Slow stretch, soft elbows' },
  'Seated Shoulder Press':  { group: 'shoulders', kind: 'compound',  range: [8, 12],  knee: 0, focus: true, setup: { seat: '2', pulley: 'Shoulder Setup' }, tips: 'Core tight, do not flare the ribs' },
  'Lateral Raise':          { group: 'shoulders', kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: '', pulley: '' }, tips: 'Lead with the elbows, stop at shoulder height, no shrugging' },
  'Reverse Fly':            { group: 'back',      kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: '2', pulley: 'Rear Delt' }, tips: 'Open your arms out to the sides like wings. Do not row them back. Squeeze the shoulder blades, keep the neck relaxed' },
  'Lat Pulldown':           { group: 'back',      kind: 'compound',  range: [8, 12],  knee: 0, focus: true, setup: { seat: '1', pulley: 'Upper' }, tips: 'Pull elbows down' },
  'Seated Row':             { group: 'back',      kind: 'compound',  range: [8, 12],  knee: 0, focus: true, setup: { seat: '3', pulley: 'Lower' }, tips: 'Lead with elbows, pause when the shoulder blades meet' },
  'Bicep Curl':             { group: 'arms',      kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: 'Standing', pulley: 'Low' }, tips: 'No swinging' },
  'Hammer Curl':            { group: 'arms',      kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: '', pulley: '' }, tips: 'Neutral grip, elbows pinned' },
  'Triceps Pushdown':       { group: 'arms',      kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: 'Standing', pulley: 'Upper' }, tips: 'Elbows tucked' },
  'Triceps Extension':      { group: 'arms',      kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: '', pulley: '' }, tips: 'Overhead, elbows point forward, full stretch' },
  'Bird Dog':               { group: 'back',      kind: 'isolation', range: [8, 12],  knee: 0, focus: true, bodyweight: true, setup: { seat: 'Floor', pulley: 'No rods' }, tips: 'Opposite arm and leg, hips level, pause 2 seconds. Reps are per side.' },
  'Ab Crunch':              { group: 'core',      kind: 'isolation', range: [15, 20], knee: 0, setup: { seat: '', pulley: '' }, tips: 'Exhale and curl, no neck pulling' },
  'Standing Hip Extension': { group: 'legs',      kind: 'isolation', range: [12, 15], knee: 1, setup: { seat: '', pulley: '' }, tips: 'Squeeze the glute, keep the hips square' },
  'Leg Extension':          { group: 'legs',      kind: 'isolation', range: [12, 15], knee: 2, setup: { seat: '', pulley: '' }, tips: 'Light, slow, controlled' },
  'Calf Raise':             { group: 'legs',      kind: 'isolation', range: [15, 20], knee: 1, setup: { seat: '', pulley: '' }, tips: 'Full stretch, pause at the top' },
  'Squat':                  { group: 'legs',      kind: 'compound',  range: [8, 12],  knee: 3, setup: { seat: '', pulley: '' }, tips: 'Slow and controlled. Stop before your knees pass 90 degrees.' },
  'Stiff Leg Dead Lift':    { group: 'legs',      kind: 'compound',  range: [8, 12],  knee: 1, setup: { seat: '', pulley: '' }, tips: 'Flat back, hinge at the hips, light weight' }
};

// Which Xceed setup each lift uses (from the manual). Lifts on the same setup are grouped in the plan
// so you reconfigure the machine as few times as possible.
SS.RIGS = { tower: 'Lat tower', cross: 'Center cross bar', frame: 'Squat pulley frame', legext: 'Leg extension seat', floor: 'Floor' };
(function () {
  const map = {
    tower: ['Lat Pulldown', 'Triceps Pushdown'],
    cross: ['Bench Press', 'Incline Bench Press', 'Chest Fly', 'Seated Shoulder Press', 'Reverse Fly', 'Triceps Extension', 'Ab Crunch'],
    frame: ['Lateral Raise', 'Bicep Curl', 'Hammer Curl', 'Seated Row', 'Squat', 'Stiff Leg Dead Lift', 'Calf Raise', 'Standing Hip Extension'],
    legext: ['Leg Extension'],
    floor: ['Bird Dog']
  };
  Object.keys(map).forEach(r => map[r].forEach(n => { if (SS.EXERCISES[n]) SS.EXERCISES[n].rig = r; }));
})();

// Two full-body days that alternate (A B A, then B A B). Arms, shoulders and back get hit every session.
// Order = priority. `min` is the short session: back, shoulders and arms, nothing else.
// Weekly sets with three sessions: arms and delts about 8-9 each per muscle, back about 12, chest about 6, legs and abs light.
SS.TEMPLATES = {
  A: {
    label: 'Workout A', min: ['Lat Pulldown', 'Seated Shoulder Press', 'Bicep Curl'],
    exercises: [
      { name: 'Lat Pulldown', sets: 3 }, { name: 'Seated Shoulder Press', sets: 3 }, { name: 'Bench Press', sets: 3 },
      { name: 'Lateral Raise', sets: 3 }, { name: 'Reverse Fly', sets: 2 }, { name: 'Bicep Curl', sets: 3 },
      { name: 'Triceps Pushdown', sets: 3 }, { name: 'Standing Hip Extension', sets: 2 }, { name: 'Ab Crunch', sets: 2 }
    ]
  },
  B: {
    label: 'Workout B', min: ['Seated Row', 'Lateral Raise', 'Triceps Extension'],
    exercises: [
      { name: 'Seated Row', sets: 3 }, { name: 'Incline Bench Press', sets: 3 }, { name: 'Lateral Raise', sets: 3 },
      { name: 'Reverse Fly', sets: 3 }, { name: 'Hammer Curl', sets: 3 }, { name: 'Triceps Extension', sets: 3 },
      { name: 'Leg Extension', sets: 2 }, { name: 'Bird Dog', sets: 2 }
    ]
  },
  // Build week 4th session: arms, delts and back stability. Only used in Build (A, legs, B, D).
  D: {
    label: 'Workout D: Arms and Delts', min: ['Lateral Raise', 'Bicep Curl', 'Triceps Extension'],
    exercises: [
      { name: 'Seated Row', sets: 3 }, { name: 'Lateral Raise', sets: 4 }, { name: 'Reverse Fly', sets: 3 },
      { name: 'Bicep Curl', sets: 3 }, { name: 'Hammer Curl', sets: 3 }, { name: 'Triceps Extension', sets: 4 }, { name: 'Bird Dog', sets: 2 }
    ]
  },
  // Leg day on the Xceed. Comes up every third session in Steady (A, B, C) and every other session in Build (A, C, B, D).
  C: {
    label: 'Workout C: Legs', min: ['Squat', 'Stiff Leg Dead Lift', 'Leg Extension'],
    exercises: [
      { name: 'Squat', sets: 4 }, { name: 'Stiff Leg Dead Lift', sets: 3 }, { name: 'Leg Extension', sets: 3 },
      { name: 'Standing Hip Extension', sets: 3 }, { name: 'Calf Raise', sets: 3 }, { name: 'Bird Dog', sets: 2 }
    ]
  }
};

// How to set up and perform each lift on the Xceed.
// Source: Bowflex Xceed Owner's Manual (page in `page`). `manual:false` = general form guidance, the manual's page is named so you can check it.
SS.HOWTO = {
  'Reverse Fly': { manual: true, page: 24, gear: 'Remove the seat and leg extension. Hand grips on the center cross bar, narrow position. Stand facing the machine.',
    steps: ['Stand on the platform facing the machine, grips in each hand, palms facing the floor, arms nearly straight.', 'Stand tall, then hinge slightly at the hips until your arms are out in front at 90 degrees to your torso.', 'Lift your chest and pinch your shoulder blades together.', 'Keep a slight bend in your arms. Move your elbows out and back until they are just behind your shoulders.', 'Reverse slowly, keeping the rear shoulders tight.'],
    keys: ['Keep about 90 degrees between upper arms and torso the whole time.', 'Shoulder blades pinched, spine straight.'] },
  'Lat Pulldown': { manual: true, page: 38, gear: 'Remove the leg extension. Hand grips on the lat tower. Sit facing the machine.',
    steps: ['Hold your arms at shoulder height, elbows bent 90 degrees. Grip the handles about as wide as your elbows.', 'Sit with your arms reaching up. Lean back slightly from the hips, not the waist.', 'Pull your shoulder blades down and together, bringing elbows down and in toward your sides.', 'At the bottom your forearms line up with the cables and your shoulder blades are fully down.', 'Return slowly without relaxing the lats.'],
    keys: ['Chest lifted, abs tight, slight arch in the lower back.', 'Do not let the grips touch your chest.'] },
  'Seated Row': { manual: true, page: 35, gear: 'Remove the leg extension and the seat. Hand grips on the squat pulley frame. Sit on the floor facing the machine.',
    steps: ['Grip the handles with palms facing each other.', 'Plant your heels against the end of the platform with knees comfortably bent. Sit tall.', 'Pinch your shoulder blades together.', 'Pull your upper arms down and back past your sides, forearms in line with the cable.', 'Return slowly. Release the shoulder blades at the end of each rep, then pinch to start the next.'],
    keys: ['Never bend forward.', 'Chest lifted, spine straight.'] },
  'Bench Press': { manual: true, page: 22, gear: 'Remove the leg extension and adjust the seat height. Hand grips on the center cross bar, wide position. Sit facing outward.',
    steps: ['Sit with the handles in your hands, arms forward in line with the cables, palms down, wrists straight.', 'Lift your chest, pinch your shoulder blades together, keep a slight arch in the lower back.', 'Press your hands forward and together.', 'Return slowly until your upper arms are out to the sides.'],
    keys: ['About 90 degrees between upper arms and torso at the bottom.', 'Do not let your elbows travel behind your shoulders.'] },
  'Incline Bench Press': { manual: true, page: 23, gear: 'Remove the leg extension and adjust the seat height. Hand grips on the center cross bar, wide position. Sit facing outward.',
    steps: ['Start like the bench press, but raise your hands 6 to 8 inches higher.', 'Palms down, wrists straight, arms in line with the cables.', 'Lift your chest and pinch your shoulder blades.', 'Open your elbows out until your upper arms are about 10 degrees above shoulder level, then press forward and in.'],
    keys: ['Elbows do not go behind your shoulders.', 'Shoulder blades pinched, spine straight.'] },
  'Chest Fly': { manual: true, page: 22, gear: 'Same setup as the bench press: remove the leg extension, set the seat height, center cross bar wide. Sit facing outward.',
    steps: ['Hold the handles with arms nearly straight in front, wrists straight.', 'Lift your chest and pinch your shoulder blades.', 'With elbows slightly bent, sweep your arms inward until your upper arms are in front of you at shoulder level.', 'Return slowly to the stretch.'],
    keys: ['Keep the same elbow bend the whole rep.', 'Limit the stretch so elbows stay in front of your shoulders.'] },
  'Seated Shoulder Press': { manual: true, page: 27, gear: 'Remove the leg extension and adjust the seat height. Hand grips on the center cross bar, wide position. Sit facing outward.',
    steps: ['Sit with knees bent and feet flat. Chest up, abs tight, slight arch in the lower back.', 'Hold the handles just above shoulder height, palms facing forward.', 'Press straight up, elbows moving up and in toward your head.', 'Lower slowly to the start, keeping tension in the front of the shoulders.'],
    keys: ['Abs tight. Do not let your lower back arch more as you press.'] },
  'Lateral Raise': { manual: true, page: 26, gear: 'Remove the seat and leg extension. Hand grips on the squat pulley frame with squat straps. Stand on the platform facing outward.',
    steps: ['Hold the grips with palms facing each other.', 'Hinge forward 15 to 20 degrees from the hips with your rear end back. Do not bend at the waist.', 'Let your arms hang in line with the cables.', 'Raise your arms out to the sides to nearly shoulder height, elbows leading.', 'Lower slowly without letting the tension go slack.'],
    keys: ['No swinging and no body English.', 'Stop at shoulder height.'] },
  'Bicep Curl': { manual: true, page: 43, gear: 'Remove the seat and leg extension. Hand grips on the squat pulley frame. Stand on the platform facing the machine.',
    steps: ['Bend down and take the grips with palms facing forward.', 'Stand with upper arms at your sides, chest lifted, abs tight, slight arch in the lower back.', 'Curl the grips forward, then up, toward your shoulders. Upper arms do not move.', 'Lower slowly along the same arc.'],
    keys: ['Elbows stay at your sides, wrists straight.'] },
  'Hammer Curl': { manual: false, page: 43, gear: 'Same setup as the bicep curl (seat and leg extension removed, hand grips on the squat pulley frame, standing), but hold the grips with palms facing each other.',
    steps: ['Stand tall with palms facing each other and upper arms at your sides.', 'Curl up toward your shoulders without letting the elbows drift forward.', 'Lower slowly.'],
    keys: ['Elbows pinned at your sides. This is a variation, so the manual shows the standard curl on page 43.'] },
  'Triceps Pushdown': { manual: true, page: 39, gear: 'Remove the seat and leg extension. Hand grips on the lat tower. Stand on the platform facing the machine.',
    steps: ['Grip the handles at shoulder width and let your arms hang at your sides.', 'Hinge forward slightly so your shoulders sit over your hands. Chest lifted, abs braced.', 'Keep your upper arms still and elbows close to your torso.', 'Bend your elbows slowly to 90 degrees, then reverse the arc until your arms are straight.'],
    keys: ['Upper arms stay motionless, wrists straight.', 'Control the way back up.'] },
  'Triceps Extension': { manual: true, page: 40, gear: 'Remove the leg extension and adjust the seat height. Hand grips on the center cross bar, narrow position. Sit facing outward.',
    steps: ['Bend your knees and place your feet flat on the floor.', 'Reach behind you and grasp the hand grips, palms facing away.', 'Keep your elbows above your shoulders, in line with the cables, wrists straight.', 'Raise your chest, pinch your shoulder blades together, keep a slight comfortable arch in your lower back.', 'Keep your upper arms still and slowly straighten your elbows so your hands arc above your head.', 'Reverse the arc slowly until your elbows are bent again.'],
    keys: ['Upper arms and shoulders stay still. Keep your wrists straight.', 'Control the way down.'] },

  'Ab Crunch': { manual: false, page: 49, gear: 'The manual shows the seated resisted crunch with the ab harness on the center cross bar, standard position, seat at its lowest (page 49).',
    steps: ['Clip the harness to the D-rings and cross your arms over your chest holding the handles.', 'Brace your abs, then curl your ribs toward your pelvis.', 'Go as far as you can without lifting your hips, then reverse slowly.'],
    keys: ['Exhale on the way up. Do not pull on your neck or lift your chin.'] },
  'Standing Hip Extension': { manual: true, page: 51, gear: 'Remove the seat and leg extension. Hand grip around the arch of your foot, on the squat pulley frame. Stand facing the machine and hold the seat back pad for balance.',
    steps: ['Secure the hand grip around the arch of one foot, knee bent about 90 degrees.', 'Hold the seat back pad for balance. Chest lifted, abs tight, a slight arch in your lower back.', 'Tighten your glute and move the whole leg backward, keeping the same knee bend.', 'Go as far as you can without any movement at the waist, then return slowly.', 'Finish all reps on one leg, then switch.'],
    keys: ['All the motion is at the hip, not the waist or lower back.', 'Reps count per leg.'] },
  'Squat': { manual: true, page: 50, gear: 'Remove the seat and leg extension. Squat bar with squat straps on the squat pulley frame. Stand on the platform, feet about shoulder width apart.',
    steps: ['Squat down, place the bar across your shoulders, and adjust the strap so there is resistance at the start.', 'Keep your chest lifted, abs tight, and a very slight arch in your lower back.', 'Rise slowly to standing, keeping your knees slightly bent at the top.', 'Lower slowly back to the start.'],
    keys: ['Do not bend at the waist or lower back.', 'Keep your knees pointing straight ahead and do not let them pass 90 degrees.', 'Never step off the platform while under resistance.'] },
  'Stiff Leg Dead Lift': { manual: true, page: 53, gear: 'Remove the seat and leg extension. Squat bar on the squat pulley frame. Stand on the platform, palms facing down.',
    steps: ['Stand with your legs very slightly bent and the bar in front of your thighs.', 'Keep your chest lifted, abs tight, and a slight arch in your lower back.', 'Bend forward at the hips, not the waist, until your torso is about 90 degrees to your legs.', 'Push your hips forward and slowly raise your trunk to standing, tightening your glutes at the top.', 'Lower slowly back to the start.'],
    keys: ['Keep your back flat. Do not arch or round it.', 'Use light weight. The manual says so for this lift.', 'Keep your knees slightly bent and your head up.'] },
  'Calf Raise': { manual: true, page: 55, gear: 'Remove the seat and leg extension. Hand grips on the squat pulley frame. Stand facing the machine with your toes on the platform and your heels hanging over the edge.',
    steps: ['Hold the grips in both hands. They give resistance and help your balance.', 'Lift your chest, tighten your abs, keep a slight arch in your lower back.', 'Press the balls of your feet into the platform and raise your heels slowly.', 'Lower slowly to a full stretch.'],
    keys: ['Keep the balls of your feet on the platform the whole time.', 'Hips and knees stay still. Only your ankles move.'] },
  'Leg Extension': { manual: true, page: 50, gear: 'Adjust the seat height. Leg extension attachment on the squat pulley frame. Sit facing outward.',
    steps: ['Sit with your knees near the pivot point and the pads on your shins.', 'Set your thighs hip width apart with kneecaps facing forward. Hold the sides of the seat.', 'Straighten your legs slowly until fully straight, kneecaps pointing up.', 'Lower slowly, keeping tension in the quads.'],
    keys: ['No kicking. Keep your knees from rotating out.', 'Light and slow.'] },
  'Bird Dog': { manual: false, page: null, gear: 'No machine. Use the floor or a mat.',
    steps: ['Start on hands and knees, hands under shoulders, knees under hips.', 'Brace your abs and extend one arm forward and the opposite leg back until they are level with your torso.', 'Pause for 2 seconds without letting your hips rotate or your lower back sag.', 'Return slowly, then repeat on the other side.'],
    keys: ['Keep your hips level. Reps count per side.'] }
};

// ---------- Other equipment ----------
// Same plan, different gear. Each setup swaps the Xceed exercise for an equivalent. Histories stay separate per exercise name.
(function () {
  const add = (name, group, kind, eq, tips, extra) => { SS.EXERCISES[name] = Object.assign({ group, kind, range: kind === 'compound' ? [8, 12] : [12, 15], knee: 0, eq, setup: { seat: '', pulley: '' }, tips }, extra || {}); };
  add('Lat Pulldown (Gym)', 'back', 'compound', 'stack', 'Pull elbows down to your sides, chest up');
  add('Seated Cable Row (Gym)', 'back', 'compound', 'stack', 'Lead with the elbows, pause when the shoulder blades meet');
  add('Cable Chest Fly (Gym)', 'chest', 'isolation', 'stack', 'Slow stretch, soft elbows');
  add('Cable Lateral Raise (Gym)', 'shoulders', 'isolation', 'stack', 'Lead with the elbow, stop at shoulder height', { start: 10 });
  add('Reverse Pec Deck (Gym)', 'back', 'isolation', 'stack', 'Squeeze the shoulder blades, keep the neck relaxed', { start: 30 });
  add('Cable Pushdown (Gym)', 'arms', 'isolation', 'stack', 'Elbows tucked, full lockout');
  add('Cable Overhead Extension (Gym)', 'arms', 'isolation', 'stack', 'Elbows point forward, full stretch');
  add('Cable Crunch (Gym)', 'core', 'isolation', 'stack', 'Curl the ribs to the pelvis, no neck pulling', { range: [15, 20] });
  add('Cable Glute Kickback (Gym)', 'legs', 'isolation', 'stack', 'Squeeze the glute, keep the hips square', { knee: 1, start: 20 });
  add('Leg Extension Machine (Gym)', 'legs', 'isolation', 'stack', 'Light, slow, controlled', { knee: 2 });
  add('Leg Press (Gym)', 'legs', 'compound', 'stack', 'Feet shoulder width, stop before your knees pass 90 degrees, do not lock out', { knee: 2, start: 90 });
  add('Leg Curl (Gym)', 'legs', 'isolation', 'stack', 'Slow and controlled, squeeze the hamstrings', { start: 40 });
  add('Calf Raise Machine (Gym)', 'legs', 'isolation', 'stack', 'Full stretch, pause at the top', { range: [15, 20], start: 60 });
  add('Goblet Squat', 'legs', 'compound', 'one', 'Hold the dumbbell at your chest, chest up, stop before your knees pass 90 degrees', { knee: 2, start: 30 });
  add('Dumbbell Romanian Deadlift', 'legs', 'compound', 'db', 'Flat back, hinge at the hips, feel the hamstrings stretch', { knee: 1, start: 25 });
  add('Dumbbell Calf Raise', 'legs', 'isolation', 'db', 'Full stretch, pause at the top', { range: [15, 20], start: 25 });
  add('Dumbbell Split Squat', 'legs', 'compound', 'db', 'Torso upright, back knee toward the floor, reps count per leg', { knee: 2, start: 15 });
  add('Dumbbell Bench Press', 'chest', 'compound', 'db', 'Shoulder blades pinned, press up and slightly back');
  add('Incline Dumbbell Press', 'chest', 'compound', 'db', 'Bench at about 30 degrees, shoulder blades pinned');
  add('Dumbbell Shoulder Press', 'shoulders', 'compound', 'db', 'Core tight, do not flare the ribs');
  add('Dumbbell Curl', 'arms', 'isolation', 'db', 'No swinging, elbows at your sides');
  add('Dumbbell Hammer Curl', 'arms', 'isolation', 'db', 'Neutral grip, elbows pinned');
  add('One-Arm Dumbbell Row', 'back', 'compound', 'db', 'Pull the elbow to your hip, keep the back flat');
  add('Bent-Over Dumbbell Row', 'back', 'compound', 'db', 'Hinge at the hips, flat back, pull to the lower ribs');
  add('Dumbbell Fly', 'chest', 'isolation', 'db', 'Soft elbows, stretch slowly', { start: 15 });
  add('Dumbbell Lateral Raise', 'shoulders', 'isolation', 'db', 'Lead with the elbows, stop at shoulder height', { start: 10 });
  add('Bent-Over Dumbbell Reverse Fly', 'back', 'isolation', 'db', 'Hinge forward, squeeze the shoulder blades', { start: 10 });
  add('Dumbbell Kickback', 'arms', 'isolation', 'db', 'Upper arm stays still, straighten the elbow fully', { start: 10 });
  add('Overhead Dumbbell Extension', 'arms', 'isolation', 'one', 'Elbows point forward, full stretch', { start: 20 });
  add('Bodyweight Crunch', 'core', 'isolation', 'rods', 'Exhale and curl, no neck pulling', { range: [15, 25], bodyweight: true });
  add('Glute Bridge', 'legs', 'isolation', 'rods', 'Drive through the heels, squeeze the glutes at the top', { range: [12, 20], bodyweight: true });

  SS.PROFILES = {
    xceed: { name: 'Bowflex Xceed (home)', blurb: 'Rods in lb per side. The setup you already know.' },
    gym: { name: 'Commercial gym', blurb: 'Cable stacks and machines in lb, dumbbells in lb each.' },
    dumbbells: { name: 'Dumbbells and a bench', blurb: 'Dumbbells in lb each, bodyweight for core and glutes.' }
  };
  SS.PROFILE_MAP = {
    xceed: {},
    gym: { 'Lat Pulldown': 'Lat Pulldown (Gym)', 'Seated Row': 'Seated Cable Row (Gym)', 'Bench Press': 'Dumbbell Bench Press', 'Incline Bench Press': 'Incline Dumbbell Press', 'Chest Fly': 'Cable Chest Fly (Gym)', 'Seated Shoulder Press': 'Dumbbell Shoulder Press', 'Lateral Raise': 'Cable Lateral Raise (Gym)', 'Reverse Fly': 'Reverse Pec Deck (Gym)', 'Bicep Curl': 'Dumbbell Curl', 'Hammer Curl': 'Dumbbell Hammer Curl', 'Triceps Pushdown': 'Cable Pushdown (Gym)', 'Triceps Extension': 'Cable Overhead Extension (Gym)', 'Ab Crunch': 'Cable Crunch (Gym)', 'Standing Hip Extension': 'Cable Glute Kickback (Gym)', 'Leg Extension': 'Leg Extension Machine (Gym)', 'Squat': 'Leg Press (Gym)', 'Stiff Leg Dead Lift': 'Leg Curl (Gym)', 'Calf Raise': 'Calf Raise Machine (Gym)' },
    dumbbells: { 'Lat Pulldown': 'One-Arm Dumbbell Row', 'Seated Row': 'Bent-Over Dumbbell Row', 'Bench Press': 'Dumbbell Bench Press', 'Incline Bench Press': 'Incline Dumbbell Press', 'Chest Fly': 'Dumbbell Fly', 'Seated Shoulder Press': 'Dumbbell Shoulder Press', 'Lateral Raise': 'Dumbbell Lateral Raise', 'Reverse Fly': 'Bent-Over Dumbbell Reverse Fly', 'Bicep Curl': 'Dumbbell Curl', 'Hammer Curl': 'Dumbbell Hammer Curl', 'Triceps Pushdown': 'Dumbbell Kickback', 'Triceps Extension': 'Overhead Dumbbell Extension', 'Ab Crunch': 'Bodyweight Crunch', 'Standing Hip Extension': 'Glute Bridge', 'Leg Extension': 'Dumbbell Split Squat', 'Squat': 'Goblet Squat', 'Stiff Leg Dead Lift': 'Dumbbell Romanian Deadlift', 'Calf Raise': 'Dumbbell Calf Raise' }
  };
  SS.profile = 'xceed';
  SS.mapName = n => (SS.PROFILE_MAP[SS.profile] || {})[n] || n;
  SS.ANIM_ALIAS = { 'Lat Pulldown (Gym)': 'Lat Pulldown', 'Seated Cable Row (Gym)': 'Seated Row', 'Cable Chest Fly (Gym)': 'Chest Fly', 'Cable Lateral Raise (Gym)': 'Lateral Raise', 'Reverse Pec Deck (Gym)': 'Reverse Fly', 'Cable Pushdown (Gym)': 'Triceps Pushdown', 'Cable Overhead Extension (Gym)': 'Triceps Extension', 'Cable Crunch (Gym)': 'Ab Crunch', 'Cable Glute Kickback (Gym)': 'Standing Hip Extension', 'Leg Extension Machine (Gym)': 'Leg Extension', 'Dumbbell Bench Press': 'Bench Press', 'Incline Dumbbell Press': 'Incline Bench Press', 'Dumbbell Shoulder Press': 'Seated Shoulder Press', 'Dumbbell Curl': 'Bicep Curl', 'Dumbbell Hammer Curl': 'Hammer Curl', 'Dumbbell Fly': 'Chest Fly', 'Dumbbell Lateral Raise': 'Lateral Raise', 'Bent-Over Dumbbell Reverse Fly': 'Reverse Fly', 'Bent-Over Dumbbell Row': 'Seated Row', 'One-Arm Dumbbell Row': 'Seated Row', 'Overhead Dumbbell Extension': 'Triceps Extension', 'Dumbbell Kickback': 'Triceps Pushdown', 'Bodyweight Crunch': 'Ab Crunch' };

  // How-to for the other setups. General form guidance (not from a manual).
  const how = (gear, steps, keys) => ({ manual: false, page: null, gear, steps, keys });
  Object.assign(SS.HOWTO, {
    'Lat Pulldown (Gym)': how('Lat pulldown machine or high cable with a wide bar. Adjust the thigh pad so your legs are locked in.', ['Grab the bar just wider than your shoulders.', 'Lean back slightly, chest up.', 'Pull the bar to your upper chest, elbows down and in.', 'Return slowly until your arms are straight.'], ['Do not swing or lean far back.', 'Pull with the elbows, not the hands.']),
    'Seated Cable Row (Gym)': how('Low cable with a V-handle. Sit with knees slightly bent and feet on the platform.', ['Sit tall and reach for the handle.', 'Pinch your shoulder blades together.', 'Pull the handle to your lower ribs.', 'Return slowly, shoulder blades releasing at the end.'], ['Never round the lower back.', 'No rocking.']),
    'Cable Chest Fly (Gym)': how('Two cables set at chest height or a pec deck machine.', ['Stand with a split stance, handles at shoulder height, soft elbows.', 'Bring the handles together in front of your chest.', 'Return slowly to a stretch.'], ['Keep the same elbow bend the whole rep.']),
    'Cable Lateral Raise (Gym)': how('Low cable, handle in the hand farthest from the stack.', ['Stand side-on, handle across your body.', 'Raise your arm out to the side to shoulder height.', 'Lower slowly.'], ['No shrugging or swinging.', 'Stop at shoulder height.']),
    'Reverse Pec Deck (Gym)': how('Pec deck machine, chest against the pad, handles pointing back.', ['Adjust the seat so the handles are at shoulder height.', 'Grab the handles with soft elbows.', 'Sweep your arms out and back, squeezing the shoulder blades.', 'Return slowly.'], ['Do not shrug.', 'Keep the chest on the pad.']),
    'Cable Pushdown (Gym)': how('High cable with a rope or straight bar.', ['Stand close with elbows pinned to your sides.', 'Push down until your arms are fully straight.', 'Return slowly to 90 degrees.'], ['Upper arms stay still.', 'Wrists straight.']),
    'Cable Overhead Extension (Gym)': how('Cable at the lowest setting, rope attachment, facing away.', ['Hold the rope behind your head, elbows pointing forward.', 'Straighten your arms overhead.', 'Lower slowly to a full stretch.'], ['Ribs down, elbows do not flare.']),
    'Cable Crunch (Gym)': how('High cable with a rope.', ['Kneel facing the stack, hold the rope by your head.', 'Curl your ribs toward your pelvis.', 'Return slowly.'], ['Move from the abs, not the hips.']),
    'Cable Glute Kickback (Gym)': how('Low cable with an ankle strap.', ['Hold the frame for balance, strap on one ankle.', 'Squeeze the glute and move the leg back.', 'Return slowly.'], ['Do not arch your lower back.']),
    'Leg Extension Machine (Gym)': how('Leg extension machine. Set the pad on your lower shins and the seat so your knees line up with the pivot.', ['Sit back, hold the handles.', 'Straighten your legs slowly.', 'Lower under control.'], ['Light and slow.']),
    'Dumbbell Bench Press': how('Flat bench and dumbbells.', ['Sit with dumbbells on your thighs, lie back, bring them to chest level.', 'Shoulder blades pinned, feet planted.', 'Press up until your arms are straight.', 'Lower slowly to chest level.'], ['Elbows about 45 to 60 degrees from your body.']),
    'Incline Dumbbell Press': how('Bench at about 30 degrees and dumbbells.', ['Lie back with dumbbells at shoulder level.', 'Press up and slightly back.', 'Lower slowly.'], ['Do not flare the elbows out wide.']),
    'Dumbbell Shoulder Press': how('Bench with back support (or stand) and dumbbells.', ['Hold the dumbbells at shoulder height, palms forward.', 'Press straight up.', 'Lower slowly.'], ['Abs tight, do not arch the lower back.']),
    'Dumbbell Curl': how('Dumbbells, standing.', ['Hold dumbbells at your sides, palms forward.', 'Curl up toward your shoulders.', 'Lower slowly.'], ['Elbows stay at your sides, no swinging.']),
    'Dumbbell Hammer Curl': how('Dumbbells, standing.', ['Hold dumbbells with palms facing each other.', 'Curl up without moving the elbows.', 'Lower slowly.'], ['Elbows pinned.']),
    'One-Arm Dumbbell Row': how('Bench and a dumbbell. Support yourself with one hand and one knee on the bench.', ['Keep your back flat.', 'Pull the dumbbell toward your hip.', 'Lower to a full stretch.'], ['Do the same reps on both sides. Do not twist.']),
    'Bent-Over Dumbbell Row': how('Dumbbells.', ['Hinge at the hips with a flat back.', 'Pull both dumbbells to your lower ribs.', 'Lower slowly.'], ['Do not round your back.']),
    'Dumbbell Fly': how('Flat bench and dumbbells.', ['Press the dumbbells up, palms facing each other.', 'With soft elbows, open your arms wide.', 'Bring them back together over your chest.'], ['Do not go deeper than a comfortable stretch.']),
    'Dumbbell Lateral Raise': how('Dumbbells, standing.', ['Hold dumbbells at your sides.', 'Raise your arms to the sides to shoulder height.', 'Lower slowly.'], ['No swinging, no shrugging.']),
    'Bent-Over Dumbbell Reverse Fly': how('Dumbbells.', ['Hinge forward with a flat back.', 'Raise your arms out to the sides, squeezing the shoulder blades.', 'Lower slowly.'], ['Light weight works best.']),
    'Dumbbell Kickback': how('Bench and a dumbbell.', ['Hinge forward, upper arm along your side.', 'Straighten the elbow fully.', 'Return slowly.'], ['Upper arm stays still.']),
    'Overhead Dumbbell Extension': how('One dumbbell, held in both hands.', ['Hold it overhead, then lower it behind your head with elbows forward.', 'Straighten your arms back up.'], ['Elbows do not flare.']),
    'Bodyweight Crunch': how('Floor or a mat.', ['Lie on your back, knees bent.', 'Exhale and curl your ribs toward your pelvis.', 'Lower slowly.'], ['Do not pull on your neck.']),
    'Leg Press (Gym)': how('Leg press machine. Set the seat so your knees are bent about 90 degrees at the start, feet shoulder width on the platform.', ['Sit back, hold the handles, feet flat.', 'Press the platform away without locking your knees.', 'Lower slowly until your knees are at about 90 degrees.'], ['Do not let your hips lift off the seat.', 'Never lock out your knees.']),
    'Leg Curl (Gym)': how('Seated or lying leg curl machine. Line your knees up with the pivot and set the pad on your lower calves.', ['Hold the handles and keep your hips down.', 'Curl your heels toward your glutes.', 'Return slowly.'], ['No jerking. Squeeze at the end.']),
    'Calf Raise Machine (Gym)': how('Standing or seated calf raise machine. Balls of your feet on the platform, heels hanging off.', ['Lower your heels for a full stretch.', 'Press up onto the balls of your feet.', 'Pause, then lower slowly.'], ['Only your ankles move.']),
    'Goblet Squat': how('One dumbbell held at your chest with both hands.', ['Feet a little wider than shoulders, chest up.', 'Squat down until your thighs are about parallel, no lower than 90 degrees at the knee.', 'Drive up through your heels.'], ['Keep the dumbbell close to your chest.', 'Knees track over your toes.']),
    'Dumbbell Romanian Deadlift': how('Dumbbells held in front of your thighs.', ['Soft knees, flat back.', 'Push your hips back and slide the dumbbells down your legs.', 'Stop when you feel a hamstring stretch, then squeeze your glutes to stand.'], ['Do not round your back.']),
    'Dumbbell Calf Raise': how('Dumbbells at your sides. Stand on the edge of a step or a plate if you can.', ['Lower your heels for a full stretch.', 'Rise up onto the balls of your feet.', 'Pause, then lower slowly.'], ['Hold something for balance.']),
    'Dumbbell Split Squat': how('Dumbbells at your sides and a split stance, one foot well in front of the other.', ['Torso upright, front foot flat.', 'Lower straight down until your back knee almost touches the floor.', 'Drive through the front heel to stand. Finish all reps, then switch legs.'], ['Reps count per leg.', 'Keep your front knee over your ankle.']),
    'Glute Bridge': how('Floor or a mat.', ['Lie on your back, knees bent, feet flat.', 'Drive through your heels and lift your hips.', 'Squeeze at the top, then lower slowly.'], ['Do not arch your lower back.'])
  });

  // ---------- Commercial gym: barbell and squat rack, Smith machine, benches, iso-lateral machines, kettlebells, plate-loaded leg press ----------
  // Barbell lifts (eq 'bar'): total lb on the bar, bar included. Smith lifts (eq 'smith'): lb of plates only. Iso-lateral and plate leg press (eq 'plate'): lb per side.
  add('Barbell Back Squat', 'legs', 'compound', 'bar', 'Bar on your upper back, chest up, stop before your knees pass 90 degrees, set the safety pins', { knee: 2, start: 65 });
  add('Barbell Bench Press', 'chest', 'compound', 'bar', 'Shoulder blades pinned, feet planted, bar to the lower chest', { start: 65 });
  add('Barbell Incline Bench Press', 'chest', 'compound', 'bar', 'Bench at about 30 degrees, bar to the upper chest', { start: 55 });
  add('Barbell Overhead Press', 'shoulders', 'compound', 'bar', 'Squeeze your glutes and abs, press straight up past your face', { start: 55 });
  add('Barbell Bent-Over Row', 'back', 'compound', 'bar', 'Hinge at the hips with a flat back, pull to the lower ribs', { start: 65 });
  add('Barbell Romanian Deadlift', 'legs', 'compound', 'bar', 'Flat back, push the hips back, bar stays close to your legs', { knee: 1, start: 75 });
  add('Barbell Curl', 'arms', 'isolation', 'bar', 'Elbows at your sides, no swinging', { start: 45 });
  add('Smith Machine Squat', 'legs', 'compound', 'smith', 'Feet slightly forward of the bar, stop before your knees pass 90 degrees', { knee: 2, start: 45 });
  add('Smith Machine Bench Press', 'chest', 'compound', 'smith', 'Shoulder blades pinned, lower to the chest, rotate the bar to rack it', { start: 45 });
  add('Smith Machine Incline Press', 'chest', 'compound', 'smith', 'Bench at about 30 degrees, lower to the upper chest', { start: 35 });
  add('Smith Machine Shoulder Press', 'shoulders', 'compound', 'smith', 'Seated with back support, press straight up', { start: 35 });
  add('Smith Machine Row', 'back', 'compound', 'smith', 'Hinge at the hips with a flat back, pull to the lower ribs', { start: 45 });
  add('Smith Machine Romanian Deadlift', 'legs', 'compound', 'smith', 'Flat back, push the hips back, keep the bar close', { knee: 1, start: 45 });
  add('Smith Machine Calf Raise', 'legs', 'isolation', 'smith', 'Full stretch at the bottom, pause at the top', { range: [15, 20], start: 60 });
  add('Iso-Lateral Row', 'back', 'compound', 'plate', 'Chest on the pad, pull the elbows back, squeeze, one arm can lead at a time', { start: 25 });
  add('Iso-Lateral Chest Press', 'chest', 'compound', 'plate', 'Seat so the handles line up with your mid chest, press out, control the return', { start: 25 });
  add('Iso-Lateral Incline Press', 'chest', 'compound', 'plate', 'Handles at upper chest height, press up and forward', { start: 25 });
  add('Iso-Lateral Shoulder Press', 'shoulders', 'compound', 'plate', 'Seat so the handles start at shoulder height, press straight up', { start: 20 });
  add('Leg Press (Plate-Loaded)', 'legs', 'compound', 'plate', 'Feet shoulder width, stop before your knees pass 90 degrees, do not lock out', { knee: 2, start: 90 });
  add('Incline Dumbbell Curl', 'arms', 'isolation', 'db', 'Bench at about 60 degrees, let the arms hang back, no swinging', { start: 10 });
  add('Chest-Supported Dumbbell Row', 'back', 'compound', 'db', 'Chest on an incline bench, pull the elbows to your hips', { start: 20 });
  add('Dumbbell Skullcrusher', 'arms', 'isolation', 'db', 'Lying on a bench, elbows point up, lower to the sides of your head', { start: 10 });
  add('Dumbbell Pullover', 'back', 'isolation', 'one', 'Soft elbows, stretch back over the head, pull over your chest', { start: 25 });
  add('Kettlebell Swing', 'legs', 'compound', 'kb', 'Hips drive it up, not the arms, flat back, snap the hips', { knee: 1, range: [12, 20], start: 27 });
  add('Kettlebell Goblet Squat', 'legs', 'compound', 'kb', 'Hold the bell at your chest, chest up, stop before your knees pass 90 degrees', { knee: 2, start: 27 });
  add('Kettlebell One-Arm Row', 'back', 'compound', 'kb', 'Flat back, pull the elbow to your hip, reps count per arm', { start: 27 });
  add('Kettlebell Overhead Press', 'shoulders', 'compound', 'kb', 'Tight core, press straight up, reps count per arm', { start: 18 });
  add('Kettlebell Romanian Deadlift', 'legs', 'compound', 'kb', 'Flat back, push the hips back, the bell stays close to your legs', { knee: 1, start: 27 });
  Object.assign(SS.ANIM_ALIAS, {
    'Barbell Back Squat': 'Squat', 'Smith Machine Squat': 'Squat', 'Kettlebell Goblet Squat': 'Squat',
    'Barbell Bench Press': 'Bench Press', 'Smith Machine Bench Press': 'Bench Press', 'Iso-Lateral Chest Press': 'Bench Press',
    'Barbell Incline Bench Press': 'Incline Bench Press', 'Smith Machine Incline Press': 'Incline Bench Press', 'Iso-Lateral Incline Press': 'Incline Bench Press',
    'Barbell Overhead Press': 'Seated Shoulder Press', 'Smith Machine Shoulder Press': 'Seated Shoulder Press', 'Iso-Lateral Shoulder Press': 'Seated Shoulder Press', 'Kettlebell Overhead Press': 'Seated Shoulder Press',
    'Barbell Bent-Over Row': 'Seated Row', 'Smith Machine Row': 'Seated Row', 'Iso-Lateral Row': 'Seated Row', 'Chest-Supported Dumbbell Row': 'Seated Row', 'Kettlebell One-Arm Row': 'Seated Row',
    'Barbell Romanian Deadlift': 'Stiff Leg Dead Lift', 'Smith Machine Romanian Deadlift': 'Stiff Leg Dead Lift', 'Kettlebell Romanian Deadlift': 'Stiff Leg Dead Lift',
    'Smith Machine Calf Raise': 'Calf Raise', 'Barbell Curl': 'Bicep Curl', 'Incline Dumbbell Curl': 'Bicep Curl'
  });
  Object.assign(SS.HOWTO, {
    'Barbell Back Squat': how('Squat rack with a barbell. Set the bar at upper chest height and the safety pins just below your bottom position.', ['Step under the bar, bar across your upper back, hands just outside your shoulders.', 'Unrack, step back, feet a little wider than your shoulders.', 'Sit down and back until your thighs are about parallel, no deeper than 90 degrees at the knee.', 'Drive through your whole foot to stand, then rack the bar when done.'], ['Always set the safety pins. Keep your chest up and knees tracking over your toes.']),
    'Barbell Bench Press': how('Flat bench in a rack with a barbell and safety stops. Use a spotter for heavy sets.', ['Lie back, eyes under the bar, feet planted, shoulder blades pinned together.', 'Unrack and lower the bar to your lower chest.', 'Press up and slightly back until your arms are straight.'], ['Never put the collars on without a spotter or safeties. Keep your butt on the bench.']),
    'Barbell Incline Bench Press': how('Incline bench at about 30 degrees with a barbell.', ['Lie back, shoulder blades pinned.', 'Lower the bar to your upper chest.', 'Press up until your arms are straight.'], ['Do not flare your elbows out wide.']),
    'Barbell Overhead Press': how('Barbell in a rack at shoulder height, standing.', ['Bar rests on your front shoulders, grip just outside them.', 'Squeeze your glutes and abs.', 'Press straight up, moving your head through at the top.', 'Lower to your shoulders under control.'], ['Do not lean back to push the weight up.']),
    'Barbell Bent-Over Row': how('Barbell on the floor or in a rack.', ['Hinge at the hips with a flat back, knees soft.', 'Pull the bar to your lower ribs.', 'Lower to full arm length without rounding.'], ['Keep the torso steady. No heaving.']),
    'Barbell Romanian Deadlift': how('Barbell at hip height in a rack or lifted from the floor.', ['Soft knees, flat back, bar in front of your thighs.', 'Push your hips back and slide the bar down your legs.', 'Stop at a hamstring stretch, then drive your hips forward.'], ['Do not round your back.']),
    'Barbell Curl': how('Straight bar or EZ bar.', ['Hold the bar at arm length, palms forward.', 'Curl up to your shoulders.', 'Lower slowly.'], ['Elbows stay at your sides.']),
    'Smith Machine Squat': how('Smith machine. Set the bar at upper chest height.', ['Bar across your upper back, feet slightly in front of the bar.', 'Twist to unrack.', 'Sit down and back until your thighs are about parallel.', 'Stand up and rotate the bar to rack it.'], ['Know where the safety stops are. Do not let your knees pass about 90 degrees.']),
    'Smith Machine Bench Press': how('Flat bench centered under the Smith bar.', ['Lie with the bar over your chest, shoulder blades pinned.', 'Twist to unrack and lower to your chest.', 'Press up, then rotate the bar to rack it.'], ['Set the stops so you can always rack it.']),
    'Smith Machine Incline Press': how('Incline bench at about 30 degrees under the Smith bar.', ['Lie back, bar over your upper chest.', 'Unrack and lower to your upper chest.', 'Press up and rack.'], ['Set the stops.']),
    'Smith Machine Shoulder Press': how('Upright bench with back support under the Smith bar.', ['Sit with the bar at chin height.', 'Press straight up.', 'Lower under control and rack when done.'], ['Keep your back on the pad.']),
    'Smith Machine Row': how('Smith machine with the bar at about knee height.', ['Hinge at the hips with a flat back, grip the bar.', 'Pull to your lower ribs.', 'Lower slowly.'], ['Do not round your back.']),
    'Smith Machine Romanian Deadlift': how('Smith machine with the bar at hip height.', ['Flat back, soft knees, bar over your thighs.', 'Push your hips back and let the bar slide down your legs.', 'Return to standing.'], ['Keep the bar close.']),
    'Smith Machine Calf Raise': how('Smith machine with a step or plate under the balls of your feet.', ['Bar across your shoulders, heels hanging off.', 'Rise onto your toes.', 'Pause, then lower for a full stretch.'], ['Slow and controlled.']),
    'Iso-Lateral Row': how('Plate-loaded iso-lateral row machine. Each arm works on its own arm.', ['Set the chest pad so you can reach the handles.', 'Pull both handles back, elbows close to your sides.', 'Squeeze, then return slowly.'], ['Do not rock your torso.']),
    'Iso-Lateral Chest Press': how('Plate-loaded iso-lateral chest press. Each arm presses on its own.', ['Set the seat so the handles line up with your mid chest.', 'Press both handles out.', 'Return slowly to a comfortable stretch.'], ['Keep your back on the pad.']),
    'Iso-Lateral Incline Press': how('Plate-loaded iso-lateral incline press.', ['Set the seat so the handles start at your upper chest.', 'Press up and forward.', 'Return slowly.'], ['Do not shrug.']),
    'Iso-Lateral Shoulder Press': how('Plate-loaded iso-lateral shoulder press.', ['Set the seat so the handles start at shoulder height.', 'Press up.', 'Return slowly.'], ['Do not arch your back.']),
    'Leg Press (Plate-Loaded)': how('Plate-loaded leg press. Load each side evenly.', ['Feet shoulder width on the platform.', 'Lower until your knees are about 90 degrees, no deeper.', 'Press up without locking your knees.'], ['Keep your hips and lower back on the pad.']),
    'Incline Dumbbell Curl': how('Incline bench at about 60 degrees and dumbbells.', ['Sit back with your arms hanging.', 'Curl up without swinging.', 'Lower to a full stretch.'], ['Slow and controlled.']),
    'Chest-Supported Dumbbell Row': how('Incline bench and dumbbells.', ['Lie chest-down on the bench.', 'Pull both dumbbells to your hips.', 'Lower slowly.'], ['No shrugging.']),
    'Dumbbell Skullcrusher': how('Flat bench and dumbbells.', ['Lie back, dumbbells over your chest with your elbows pointing up.', 'Bend your elbows to lower toward the sides of your head.', 'Straighten your arms.'], ['Keep your upper arms still.']),
    'Dumbbell Pullover': how('Flat bench and one dumbbell held in both hands.', ['Lie across or along the bench, dumbbell over your chest.', 'Lower it back over your head with soft elbows.', 'Pull it back over your chest.'], ['Stop at a comfortable stretch.']),
    'Kettlebell Swing': how('One kettlebell on the floor in front of you.', ['Feet shoulder width, hinge and grab the bell with both hands.', 'Hike it back, then drive your hips forward to swing it to chest height.', 'Let it fall back and hinge again.'], ['The hips drive it, not the arms. Flat back.']),
    'Kettlebell Goblet Squat': how('One kettlebell held at your chest.', ['Feet a little wider than shoulders.', 'Squat down between your knees until your thighs are about parallel.', 'Stand up.'], ['Chest up.']),
    'Kettlebell One-Arm Row': how('One kettlebell and a bench or a flat-back hinge.', ['Support yourself with one hand and hinge.', 'Pull the bell to your hip.', 'Lower slowly. Do the same reps each side.'], ['Do not twist.']),
    'Kettlebell Overhead Press': how('One kettlebell held at your shoulder.', ['Rack the bell at your shoulder, forearm vertical.', 'Press straight up.', 'Lower under control. Do the same reps each side.'], ['Tight core.']),
    'Kettlebell Romanian Deadlift': how('One kettlebell held in front of your thighs.', ['Soft knees, flat back.', 'Hinge at the hips and slide the bell down your legs.', 'Stand tall.'], ['Keep the bell close.'])
  });
})();
