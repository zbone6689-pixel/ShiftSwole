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
