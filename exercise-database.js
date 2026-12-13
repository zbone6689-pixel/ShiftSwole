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
  'Reverse Fly':            { group: 'back',      kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: '2', pulley: 'Rear Delt' }, tips: 'Squeeze the shoulder blades, keep the neck relaxed' },
  'Lat Pulldown':           { group: 'back',      kind: 'compound',  range: [8, 12],  knee: 0, focus: true, setup: { seat: '1', pulley: 'Upper' }, tips: 'Pull elbows down' },
  'Seated Row':             { group: 'back',      kind: 'compound',  range: [8, 12],  knee: 0, focus: true, setup: { seat: '3', pulley: 'Lower' }, tips: 'Lead with elbows, pause when the shoulder blades meet' },
  'Bicep Curl':             { group: 'arms',      kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: 'Standing', pulley: 'Low' }, tips: 'No swinging' },
  'Hammer Curl':            { group: 'arms',      kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: '', pulley: '' }, tips: 'Neutral grip, elbows pinned' },
  'Triceps Pushdown':       { group: 'arms',      kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: 'Standing', pulley: 'Upper' }, tips: 'Elbows tucked' },
  'Triceps Extension':      { group: 'arms',      kind: 'isolation', range: [12, 15], knee: 0, focus: true, setup: { seat: '', pulley: '' }, tips: 'Overhead, elbows point forward, full stretch' },
  'Bird Dog':               { group: 'back',      kind: 'isolation', range: [8, 12],  knee: 0, focus: true, bodyweight: true, setup: { seat: 'Floor', pulley: 'No rods' }, tips: 'Opposite arm and leg, hips level, pause 2 seconds. Reps are per side.' },
  'Ab Crunch':              { group: 'core',      kind: 'isolation', range: [15, 20], knee: 0, setup: { seat: '', pulley: '' }, tips: 'Exhale and curl, no neck pulling' },
  'Standing Hip Extension': { group: 'legs',      kind: 'isolation', range: [12, 15], knee: 1, setup: { seat: '', pulley: '' }, tips: 'Squeeze the glute, keep the hips square' },
  'Leg Extension':          { group: 'legs',      kind: 'isolation', range: [12, 15], knee: 2, setup: { seat: '', pulley: '' }, tips: 'Light, slow, only if the knee is quiet' },
  'Calf Raise':             { group: 'legs',      kind: 'isolation', range: [15, 20], knee: 1, setup: { seat: '', pulley: '' }, tips: 'Full stretch, pause at the top' },
  'Squat':                  { group: 'legs',      kind: 'compound',  range: [8, 12],  knee: 3, setup: { seat: '', pulley: '' }, tips: 'Box squat to a bench. Only when the knee is quiet.' }
};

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
  'Triceps Extension': { manual: false, page: 40, gear: 'Check page 40 of the manual for the exact Xceed setup (grips and pulley position).',
    steps: ['Hold the handles overhead with elbows pointing forward and upper arms still.', 'Straighten your arms fully, then lower slowly to a full stretch.'],
    keys: ['Do not let your elbows flare out. Keep your ribs down.'] },
  'Ab Crunch': { manual: false, page: 49, gear: 'The manual shows the seated resisted crunch with the ab harness on the center cross bar, standard position, seat at its lowest (page 49).',
    steps: ['Clip the harness to the D-rings and cross your arms over your chest holding the handles.', 'Brace your abs, then curl your ribs toward your pelvis.', 'Go as far as you can without lifting your hips, then reverse slowly.'],
    keys: ['Exhale on the way up. Do not pull on your neck or lift your chin.'] },
  'Standing Hip Extension': { manual: false, page: 51, gear: 'See page 51 of the manual for the standing hip extension (knee bent) setup.',
    steps: ['Stand tall holding the frame for balance.', 'Squeeze the glute and move your leg back, keeping your hips square.', 'Return slowly.'],
    keys: ['Stop if the knee gets sore. Do not arch your lower back to get more range.'] },
  'Leg Extension': { manual: true, page: 50, gear: 'Adjust the seat height. Leg extension attachment on the squat pulley frame. Sit facing outward.',
    steps: ['Sit with your knees near the pivot point and the pads on your shins.', 'Set your thighs hip width apart with kneecaps facing forward. Hold the sides of the seat.', 'Straighten your legs slowly until fully straight, kneecaps pointing up.', 'Lower slowly, keeping tension in the quads.'],
    keys: ['No kicking. Keep your knees from rotating out.', 'Light and slow. Stop if the knee gets sore.'] },
  'Bird Dog': { manual: false, page: null, gear: 'No machine. Use the floor or a mat.',
    steps: ['Start on hands and knees, hands under shoulders, knees under hips.', 'Brace your abs and extend one arm forward and the opposite leg back until they are level with your torso.', 'Pause for 2 seconds without letting your hips rotate or your lower back sag.', 'Return slowly, then repeat on the other side.'],
    keys: ['Keep your hips level. Reps count per side.'] }
};
