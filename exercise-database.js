// exercise-database.js
// Every exercise carries what the coach needs to decide things:
//   range  = rep range for double progression (hit the top on every set, then add resistance)
//   knee   = how much it loads the knee, 0 none / 1 low / 2 moderate / 3 high
//   setup  = seat / pulley cues (you can edit these in the app; edits are saved on your phone)
window.SS = window.SS || {};
SS.EXERCISES = {
  'Bench Press':            { group: 'push', kind: 'compound',  range: [8, 12],  knee: 0, setup: { seat: '1', pulley: 'Bench Setup' }, tips: 'Chest up, shoulders back' },
  'Incline Bench Press':    { group: 'push', kind: 'compound',  range: [8, 12],  knee: 0, setup: { seat: '', pulley: '' }, tips: 'Shoulder blades pinned, press up and slightly back' },
  'Seated Shoulder Press':  { group: 'push', kind: 'compound',  range: [8, 12],  knee: 0, setup: { seat: '2', pulley: 'Shoulder Setup' }, tips: 'Core tight, do not flare the ribs' },
  'Chest Fly':              { group: 'push', kind: 'isolation', range: [12, 15], knee: 0, setup: { seat: '1', pulley: 'Fly Setup' }, tips: 'Slow stretch, soft elbows' },
  'Triceps Pushdown':       { group: 'push', kind: 'isolation', range: [12, 15], knee: 0, setup: { seat: 'Standing', pulley: 'Upper' }, tips: 'Elbows tucked' },
  'Lat Pulldown':           { group: 'pull', kind: 'compound',  range: [8, 12],  knee: 0, setup: { seat: '1', pulley: 'Upper' }, tips: 'Pull elbows down' },
  'Seated Row':             { group: 'pull', kind: 'compound',  range: [8, 12],  knee: 0, setup: { seat: '3', pulley: 'Lower' }, tips: 'Lead with elbows' },
  'Reverse Fly':            { group: 'pull', kind: 'isolation', range: [12, 15], knee: 0, setup: { seat: '2', pulley: 'Rear Delt' }, tips: 'Squeeze upper back' },
  'Bicep Curl':             { group: 'pull', kind: 'isolation', range: [12, 15], knee: 0, setup: { seat: 'Standing', pulley: 'Low' }, tips: 'No swinging' },
  'Hammer Curl':            { group: 'pull', kind: 'isolation', range: [12, 15], knee: 0, setup: { seat: '', pulley: '' }, tips: 'Neutral grip, elbows pinned' },
  'Ab Crunch':              { group: 'core', kind: 'isolation', range: [15, 20], knee: 0, setup: { seat: '', pulley: '' }, tips: 'Exhale and curl, no neck pulling' },
  'Standing Hip Extension': { group: 'legs', kind: 'isolation', range: [12, 15], knee: 1, setup: { seat: '', pulley: '' }, tips: 'Squeeze the glute, keep the hips square' },
  'Leg Extension':          { group: 'legs', kind: 'isolation', range: [12, 15], knee: 2, setup: { seat: '', pulley: '' }, tips: 'Light, slow, only if the knee is quiet' },
  'Calf Raise':             { group: 'legs', kind: 'isolation', range: [15, 20], knee: 1, setup: { seat: '', pulley: '' }, tips: 'Full stretch, pause at the top' },
  'Squat':                  { group: 'legs', kind: 'compound',  range: [8, 12],  knee: 3, setup: { seat: '', pulley: '' }, tips: 'Box squat to a bench. Only when the knee is quiet.' }
};

// Two full-body days that alternate. Order = priority (the "minimum" session keeps the first three).
SS.TEMPLATES = {
  A: { label: 'Workout A', exercises: ['Bench Press', 'Lat Pulldown', 'Seated Shoulder Press', 'Triceps Pushdown', 'Standing Hip Extension', 'Ab Crunch'] },
  B: { label: 'Workout B', exercises: ['Incline Bench Press', 'Seated Row', 'Chest Fly', 'Reverse Fly', 'Bicep Curl', 'Leg Extension', 'Ab Crunch'] }
};
