// coach-voice.js: the coach's mouth. Three levels: mild, sergeant, brutal. Picks a line by situation, stable for the day.
// Rules: it only gets on you when you dodged. Planned rest, bad sleep and real soreness get a straight answer, never shaming.
// It goes after effort and excuses, never your body, weight or anything personal.
window.SS = window.SS || {};
SS.VOICE = {
  ready: {
    mild: ['Send It day. Warm up and get it done.', 'Good window to train. Let\'s go.', 'Today counts. Start the session.'],
    sergeant: ['Send It day. Start the session. Now.', 'The plan is set. Your only job is showing up.', 'No debate. Open the workout.'],
    brutal: ['Send It day. Quit scrolling and go lift, you legend.', 'The weights aren\'t going to lift themselves. Move.', 'Nobody ever got jacked by thinking about it. Start the session.', 'Future you is watching. Don\'t be a bitch, go train.']
  },
  gap: {
    mild: ['It\'s been a few days. Easy one today gets you back on track.', 'Time to get back in. Even a short session counts.'],
    sergeant: ['It\'s been {n} days since you trained. That ends today.', '{n} days off. Get the next one on the board.'],
    brutal: ['{n} days since your last session. Is the gym closed or are you just a bitch? Get in there.', '{n} days. The muscle you built is quietly leaving. Go.', 'Day {n} of doing nothing. Start the session.']
  },
  easy: {
    mild: ['Lighter day by design. Do the work and stay controlled.'],
    sergeant: ['Easy session on purpose. Stay crisp, stop short of failure.'],
    brutal: ['Easier day, not a day off. Show up and do it clean.']
  },
  protein_low: {
    mild: ['Protein is low today. Add a shake or a protein-first meal.'],
    sergeant: ['Protein is behind. {g} g to go. Eat something with protein now.'],
    brutal: ['{g} g of protein still to go and the day is half over. Eat something, champ.', 'Protein is low. Muscle doesn\'t build on vibes. {g} g to go.']
  },
  protect: {
    mild: ['Rest is part of the plan. Sleep and eat.', 'Easy day on purpose. Recover.'],
    sergeant: ['Recovery day. Do it right: sleep, protein, water.', 'Rest is the assignment today. Don\'t skip it.'],
    brutal: ['Rest day. This is the one day I won\'t talk shit. Sleep, eat, get back at it.', 'Recovering is not being soft. Sleep like it\'s your job.']
  },
  lowsleep: {
    mild: ['Short sleep. Keep it light today and sleep more tonight.'],
    sergeant: ['Under 5 hours. Short session only. Sleep is training too.'],
    brutal: ['Under 5 hours of sleep. Not a day to be a hero. Short session, then go to bed.']
  },
  done: {
    mild: ['Session done. Nice work.', 'Logged. Good job today.'],
    sergeant: ['Session logged. Good. Do it again next time.', 'Done. Now eat and recover.'],
    brutal: ['Done. You showed up. Don\'t get cocky, do it again.', 'Logged. Not bad for someone who didn\'t want to go.', 'That\'s how it\'s done. Now eat your protein, champ.']
  },
  excuse_ok: {
    mild: ['Fair enough. Rest up and come back strong.'],
    sergeant: ['Valid reason. Recover, then be back on the next Send It day.'],
    brutal: ['Fine, that\'s a real reason. Rest. But the next Send It day you\'re mine.']
  },
  excuse_lazy: {
    mild: ['Noted. Try for a short session instead of nothing.'],
    sergeant: ['"Don\'t feel like it" is not a reason. Do the minimum session at least.'],
    brutal: ['"Don\'t feel like it"? Don\'t be a bitch. Nobody feels like it. Do the minimum session or admit you quit.']
  },
  light: {
    mild: ['You had a lot left in the tank. Add some resistance next time.'],
    sergeant: ['Too light. Reps left should be 1 or 2, not 4. Add weight.'],
    brutal: ['Too light again. That wasn\'t a workout, that was a stretch. Add weight.', 'You finished with reps to spare. Stop babying the rods.']
  },
  heavy: {
    mild: ['A bit heavy today. Drop a step and own the reps.'],
    sergeant: ['Too heavy. Reps below range don\'t build much. Drop a step.'],
    brutal: ['Ego lifting. Reps fell apart. Drop a step and do it right.']
  },
  right: {
    mild: ['Right in the zone. Keep it up.'],
    sergeant: ['Right on target. That is what working hard looks like.'],
    brutal: ['Right on. That\'s the zone. Now do it again and add a rep.', 'Good effort. Don\'t let it go to your head, nothing is done yet.']
  },
  pr: {
    mild: ['New best! Nice progress.'],
    sergeant: ['New best. That is how progress works.'],
    brutal: ['New personal best. Look at you, actually getting stronger.']
  }
};
SS.say = (sit, level, seed, vars) => {
  const set = (SS.VOICE[sit] || {})[level] || (SS.VOICE[sit] || {}).brutal || [''];
  let h = 0; const k = sit + String(seed || ''); for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
  let s = set[h % set.length]; Object.keys(vars || {}).forEach(v => { s = s.replace('{' + v + '}', vars[v]); }); return s;
};
