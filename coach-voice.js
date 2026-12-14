// coach-voice.js: the coach's mouth. Three levels: mild, sergeant, brutal. Picks a line by situation, stable for the day,
// and never the same line two days running for the same situation.
// Rules: it only gets on you when you dodged. Planned rest, bad sleep and real soreness get a straight answer, never shaming.
// It goes after effort and excuses, never your body, weight or anything personal. Praise is allowed to be loud too.
// Variables: {n} days or sessions, {t} weekly target, {left} sessions still needed, {w} week streak.
window.SS = window.SS || {};
SS.VOICE = {
  ready: {
    mild: ["Send It day. Warm up and get it done.", "Good window to train. Let's go.", "Today counts. Start the session.", "You're recovered and the day is yours. Make it a good one.", "Strong day to push. Take your time warming up, then go."],
    sergeant: ["Send It day. Start the session. Now.", "The plan is set. Your only job is showing up.", "No debate. Open the workout.", "Everything is lined up. Execute.", "You're fresh. Spend it on something that counts."],
    brutal: ["Send It day. Quit scrolling and go lift, you legend.", "The weights aren't going to lift themselves. Move.", "Nobody ever got jacked by thinking about it. Start the session.", "Future you is watching. Don't be a bitch, go train.", "Your rested body is wasted on a couch. Get to the Bowflex.", "You slept, you ate, you have time. What exactly is the holdup?", "The rods are bored. Go give them something to do.", "Today is a Send It day. Act like it, champ.", "Big day to add reps. Or you can add another episode. Choose wisely.", "Stop admiring the plan and go work it."]
  },
  easy: {
    mild: ["Lighter day by design. Do the work and stay controlled.", "Steady effort today. Smooth reps, no hero stuff.", "A calm day still counts. Show up and do it clean."],
    sergeant: ["Easy session on purpose. Stay crisp, stop short of failure.", "Controlled work today. Quality over weight.", "Cruise day. Same weights, clean reps, then you're done."],
    brutal: ["Easier day, not a day off. Show up and do it clean.", "Cruise day. Lighter does not mean lazy.", "Same weights as last time. Make them look easy, then go eat.", "Not a Send It day. You still have to show up, genius.", "Today's job is clean reps. Don't turn it into a nap.", "Easy is not optional, it's strategy. Now go do it."]
  },
  legday: {
    mild: ["Leg day. Slow, controlled squats and you'll be done before you know it.", "Legs today. Build the base, keep it smooth.", "Leg day on the Xceed. Steady reps and good form."],
    sergeant: ["Leg day. No skipping it, it's the other half of the plan.", "Legs today. Squat with control and finish what you start.", "Lower body assignment. Execute every set."],
    brutal: ["Leg day. Yes, you have to. No, the upper body won't carry you.", "Skipping legs is how you end up with great arms and a weak base. Squat.", "Legs today. Your arms will wait. They always do.", "Nobody ever regretted leg day. Plenty regret hiding from it.", "Squat day. The floor isn't going to push itself away.", "You love arms day. Prove you can handle the hard stuff too."]
  },
  armsday: {
    mild: ["Arms and delts day. This is the fun one, enjoy it.", "Arms and shoulders today. Great chance to build what you want most.", "Workout D. Pump, squeeze, repeat."],
    sergeant: ["Arms and delts. Every rep with intent.", "Workout D: the show muscles. Earn them.", "Bigger arms and shoulders are made today. Get to it."],
    brutal: ["Arms day. Yes, the one you've been waiting for. Don't waste it.", "Time to build the arms you keep talking about. Go.", "Lateral raises are small and mean. So is the plan. Start.", "You asked for bigger arms and shoulders. Today is where they come from.", "Curl like you mean it. The mirror is watching.", "Workout D. This is the good stuff. Don't phone it in."]
  },
  phase_build: {
    mild: ["Build phase: you're set up to make real progress. Keep showing up.", "Four sessions a week is the plan. Each one is a step forward.", "You're in Build. Small gains every session add up fast."],
    sergeant: ["Build phase. Four sessions a week. Hit them all.", "Build means progress. Add reps, then weight, every chance you get.", "This is a growth block. Treat every session that way."],
    brutal: ["Build phase. This is the block where you actually change how you look. Don't coast.", "Four sessions a week. Not three, not 'we'll see'. Four.", "Build week. The only wrong move is wasting it.", "You wanted jacked fast. This is what fast looks like, so show up.", "Every rep in Build either counts or it doesn't. Make them count."]
  },
  phase_maintain: {
    mild: ["Maintain phase: hold what you've built and keep the habit going.", "Two sessions this week is plenty. Keep your weights and stay consistent."],
    sergeant: ["Maintain phase. Hold your weights, keep the routine.", "Short and steady. Don't let the habit slip."],
    brutal: ["Maintain phase. Not a vacation, a hold. Keep the muscle you earned.", "Hold the line. Two clean sessions, then back to work when you're ready.", "Maintaining still means lifting. Don't let it turn into 'taking a break'."]
  },
  phase_deload: {
    mild: ["Deload week. Easy sets now means stronger lifts next week.", "Light work on purpose. Your body is catching up on the gains."],
    sergeant: ["Deload. Half the sets, lighter weights. Don't turn it into a max effort.", "Recovery week. Follow the plan and come back stronger."],
    brutal: ["Deload week. Yes, I'm telling you to go easy. Don't take that as an invitation to quit.", "Going light is smart, not soft. Do it and stop with plenty left.", "This is the week your body cashes in. Stay out of its way."]
  },
  streak: {
    mild: ["That's {w} weeks in a row hitting your target. Great consistency.", "{w} weeks straight. That habit is the real progress."],
    sergeant: ["{w} weeks in a row on target. Keep the chain unbroken.", "{w} week streak. Don't be the one to end it."],
    brutal: ["{w} weeks in a row. Okay, fine, you're actually doing this. Don't screw it up now.", "{w} week streak. Most people quit by now. Don't be most people.", "{w} straight weeks. That's not luck, that's you showing up. Again."]
  },
  gap: {
    mild: ["It's been a few days. Easy one today gets you back on track.", "Time to get back in. Even a short session counts.", "It's been {n} days. No guilt, just start the next one."],
    sergeant: ["It's been {n} days since you trained. That ends today.", "{n} days off. Get the next one on the board.", "{n} days without a session. Fix it now."],
    brutal: ["{n} days since your last session. Is the gym closed or are you just a bitch? Get in there.", "{n} days. The muscle you built is quietly leaving. Go.", "Day {n} of doing nothing. Start the session.", "{n} days off. The Bowflex is starting to think you left it.", "It's been {n} days. Your excuses are in great shape though.", "{n} days. Short session counts. Zero sessions doesn't."]
  },
  protect: {
    mild: ["Rest is part of the plan. Sleep and eat.", "Easy day on purpose. Recover.", "Recovery is when the muscle gets built. Take it seriously."],
    sergeant: ["Recovery day. Do it right: sleep and eat well.", "Rest is the assignment today. Don't skip it.", "Rest day. Recover hard so you can train hard."],
    brutal: ["Rest day. This is the one day I won't talk shit. Sleep, eat, get back at it.", "Recovering is not being soft. Sleep like it's your job.", "Gains Nap. Earned, not stolen. Enjoy it.", "Nothing to prove today. Sleep, eat, and come back mean.", "Rest day. For once, the lazy option is the right one."]
  },
  lowsleep: {
    mild: ["Short sleep. Keep it light today and sleep more tonight.", "Not much sleep. Go easy and make tonight a good one."],
    sergeant: ["Under 5 hours. Short session only. Sleep is training too.", "Low sleep. Cut the workout short and recover."],
    brutal: ["Under 5 hours of sleep. Not a day to be a hero. Short session, then go to bed.", "You ran on fumes. Smart move is short and light. Don't make it stupid.", "Tired is real. Do the minimum and sleep. That's not weakness."]
  },
  done: {
    mild: ["Session done. Nice work.", "Logged. Good job today.", "That was a good one. Eat and rest up.", "Another session in the books. Proud of that."],
    sergeant: ["Session logged. Good. Do it again next time.", "Done. Now eat and recover.", "Mission complete. Rest and refuel.", "Work finished. That's how a plan gets done."],
    brutal: ["Done. You showed up. Don't get cocky, do it again.", "Logged. Not bad for someone who didn't want to go.", "That's how it's done. Now eat your protein, champ.", "Look at you, doing the thing. Go eat.", "Session in the bank. Nobody can take that from you.", "You walked in a maybe and left a beast. Well, a decent one.", "Good work. Annoyingly good. Now recover."]
  },
  excuse_ok: {
    mild: ["Fair enough. Rest up and come back strong.", "That's a real reason. Take care of it."],
    sergeant: ["Valid reason. Recover, then be back on the next Send It day.", "Understood. Handle it and get back on plan."],
    brutal: ["Fine, that's a real reason. Rest. But the next Send It day you're mine.", "Real reason, so no roast. Back at it next time.", "I'll allow it. Don't make a habit of it."]
  },
  excuse_lazy: {
    mild: ["Noted. Try for a short session instead of nothing.", "It happens. A short one still beats none."],
    sergeant: ["\"Don't feel like it\" is not a reason. Do the minimum session at least.", "Motivation is overrated. Do the minimum session."],
    brutal: ["\"Don't feel like it\"? Don't be a bitch. Nobody feels like it. Do the minimum session or admit you quit.", "Your couch called. It doesn't care about your arms. Do the short one.", "Feeling like it is a luxury. Do the minimum and earn it.", "That excuse has the strength of a wet noodle. Start the session."]
  },
  light: {
    mild: ["You had a lot left in the tank. Add some resistance next time.", "That looked easy. Next time, step it up a notch."],
    sergeant: ["Too light. Reps left should be 1 or 2, not 4. Add weight.", "Too easy. Raise the resistance."],
    brutal: ["Too light again. That wasn't a workout, that was a stretch. Add weight.", "You finished with reps to spare. Stop babying the rods.", "I've seen warm-ups harder than that. Add a step.", "The weights called, they want you to take them seriously."]
  },
  heavy: {
    mild: ["A bit heavy today. Drop a step and own the reps.", "That was a fight. Drop a step and the reps will come."],
    sergeant: ["Too heavy. Reps below range don't build much. Drop a step.", "Heavy. Back off one step and clean up the reps."],
    brutal: ["Ego lifting. Reps fell apart. Drop a step and do it right.", "That weight won. Drop a step and take it back.", "Not enough reps to count. Lower it and earn the number.", "You picked a number your reps couldn't back up. Drop a step and make it honest.", "Grinding sloppy reps just to say you lifted it? Drop a step."]
  },
  right: {
    mild: ["Right in the zone. Keep it up.", "That's exactly the effort you want. Great work.", "Spot on. Build on that next time."],
    sergeant: ["Right on target. That is what working hard looks like.", "Perfect effort. Repeat it.", "Zone achieved. That's the standard."],
    brutal: ["Right on. That's the zone. Now do it again and add a rep.", "Good effort. Don't let it go to your head, nothing is done yet.", "Oh look, you can actually do it right. Keep going.", "That's the work. That's what changes how you look.", "Dialed in. Annoyingly good. More of that.", "You nailed the effort. Now let's see you beat it."]
  },
  pr: {
    mild: ["New best! Nice progress.", "A new record. That's real, earned progress.", "You got stronger today. Well done."],
    sergeant: ["New best. That is how progress works.", "Record set. Raise the standard.", "New best. Now beat it."],
    brutal: ["New personal best. Look at you, actually getting stronger.", "A PR. Didn't think you had it in you. I'm happy to be wrong.", "New best! The old you just got passed.", "Record broken. Don't celebrate, do another one.", "Stronger than last time. That's the whole game, and you just won a round."]
  },
  week_hit: {
    mild: ["You hit {n} of {t} sessions this week. Great consistency.", "Target met: {n} sessions. That's how results happen."],
    sergeant: ["{n} of {t} sessions. Target met. Keep the pace.", "Weekly target hit. Do it again next week."],
    brutal: ["{n} of {t} sessions. Target hit. Who are you and what did you do with the lazy one?", "{n} sessions this week. That's a good week. Don't get comfortable.", "You hit the number. Stack another week on it."]
  },
  week_close: {
    mild: ["{n} of {t}. One more session gets you there.", "So close. {left} more and the week is done."],
    sergeant: ["{n} of {t}. {left} more session to hit target.", "Almost there. Finish the week."],
    brutal: ["{n} of {t}. So close. Don't stop at 'almost'.", "{left} more and you've got the week. Do it.", "You're right at the finish line. Don't sit down now."]
  },
  week_mid: {
    mild: ["{n} of {t} sessions so far. Keep chipping away.", "Good start to the week. {left} more to go."],
    sergeant: ["{n} of {t} sessions. {left} to go. Get them done.", "Halfway there. Don't stall."],
    brutal: ["{n} of {t}. Not bad, not done. Keep moving.", "{left} sessions left this week. The clock doesn't care about your mood.", "Decent start. Finish like you meant it."]
  },
  week_zero: {
    mild: ["No sessions yet this week. Today is a good day to start.", "A fresh week. Get the first one on the board."],
    sergeant: ["Zero sessions this week. Fix it today.", "Nothing logged yet. Start the first session."],
    brutal: ["Zero sessions this week. The Bowflex is gathering dust.", "Nothing logged. The week isn't going to train itself.", "A flat zero. Make it a one."]
  }
};
SS.hash = k => { let h = 0; k = String(k); for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return h; };
// Never repeat yesterday's line for the same situation: remember the last pick and the day it was made.
SS._mem = (() => { try { return JSON.parse(localStorage.getItem('ss8voice') || '{}'); } catch (e) { return {}; } })();
SS._memSave = () => { try { localStorage.setItem('ss8voice', JSON.stringify(SS._mem)); } catch (e) { } };
SS.say = (sit, level, seed, vars) => {
  const set = (SS.VOICE[sit] || {})[level] || (SS.VOICE[sit] || {}).brutal || [''];
  const key = sit + '|' + level, day = String(seed || ''), m = SS._mem[key];
  let idx;
  if (m && m.day === day && m.idx < set.length) idx = m.idx;
  else {
    idx = SS.hash(sit + level + day) % set.length;
    if (m && set.length > 1 && idx === m.idx) idx = (idx + 1) % set.length;
    SS._mem[key] = { day, idx }; SS._memSave();
  }
  let s = set[idx]; Object.keys(vars || {}).forEach(v => { s = s.split('{' + v + '}').join(vars[v]); }); return s;
};
