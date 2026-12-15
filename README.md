# ShiftSwole

Built for Shift Workers. A personal coaching app that tells you **when** to train, **how** to train and **how hard**, based on your real shift calendar, how you slept and how you feel.

Install, open, train. No account, no server: everything is stored on your phone.

## How it decides

- **When**: your D Team calendar (`schedule-data.js`) gives today's shift and where you are in the block. Eves mornings and the middle days off are your Send It days. Mids and Days weeks are hold days. The first day off after nights is rest.
- **How hard**: four modes. `PUSH` tries to add reps or one rod step, `HOLD` repeats last settings and stops 2-3 reps short, `MIN` is three lifts and two sets, `REST` is recovery. A 10-second check-in (sleep, energy, soreness) can only turn the dial down.
- **The plan**: two workouts, A and B, built around bigger arms, shoulders and a stable back (starred lifts), with chest, hips, legs and core still in. A MIN day is just the three most important starred lifts.
- **Not too light, not too heavy**: the first time you do a lift, a short calibration (up to 4 tries) finds your rod setting from reps done and reps left. After every Send It lift you get a verdict: Right on, Too light or Too heavy, and the next setting. Far too easy jumps two steps.
- **Equipment setup**: a first-run welcome screen picks your gear (Bowflex Xceed, commercial gym, or dumbbells and a bench), goal muscles, sessions per week and coach voice. Each setup swaps in equivalent lifts, measures weight in lb (per side for the Xceed rods, lb on the stack for cables and machines, lb each for dumbbells) and keeps its own history. Change it any time in Settings.
- **Time**: the welcome screen and Settings ask how long you have (30 to 90 minutes). The plan is trimmed to fit, least important work first, and shows the estimated minutes.
- **Goal**: Settings lets you pick any number of priority muscle groups (all six gives an even plan) (default back, shoulders, arms). They go first, get an extra set and the star. Sessions per week can be 2 to 5.
- **Bike (light)**: on Cruise, Quick Pump and Gains Nap days the app can offer a short easy Yesoul ride (12 min to start, 10 on days you also lift, max 25, max 3 a week, +2 minutes each ride). Never on a Send It day.
- **Eat today**: Home tells you what to eat for your shift block, with meal times and simple foods. Nothing to log.
- **Accountability**: a coach line on Home and in the session review, with three voices (Mild, Drill sergeant, Brutal) in Settings. It only gets on you when you dodged: planned rest, short sleep and real soreness get a straight answer. Backing off a Send It day asks why, and "just don't feel like it" is counted. Progress opens with a weekly report card (sessions vs target, week streak, one thing to fix).
- **Progress**: photos (front/side/back) and tape measurements come first, then an effort check, health averages and strength. The scale is optional and sits near the bottom. Photos stay on the phone and are not in the backup file.
- **How**: two full-body workouts (A and B) alternate.
- **Progression**: double progression on the Bowflex Xceed rod setting (steps of 5 lb per side). Hit the top of the rep range on every set with a rep in reserve and the next push session goes up one step.

## Files

| File | Job |
|---|---|
| `index.html`, `style.css` | Layout and look |
| `app.js` | Screens, storage, buttons |
| `schedule-data.js` | Your calendar, one letter per day (M Mids, D Days, E Eves, O Off) |
| `schedule-engine.js` | Shift hours, blocks, training windows |
| `exercise-database.js` | Exercises, rep ranges, workouts A and B |
| `equipment-profiles.js` | Xceed rods and settings |
| `coach-engine.js` | Mode picker, session builder, progression, records, weight trend |
| `nutrition-engine.js` | What to eat today, by shift block |
| `sw.js`, `manifest.webmanifest` | Install and offline support |

## Adding next year's calendar

Open `schedule-data.js` and add a line to `SS.SCHEDULE`, for example `2028: '...'`: one character per day from January 1, 365 characters (366 in a leap year), using M, D, E and O. A day with no calendar shows "No schedule" and you can still set it by hand with "Change today".

## Your data

Sessions, weights and settings live in your browser's storage. Use Settings, then Export backup, now and then. Importing a backup restores everything.

## Deploying

Serve the folder as static files (GitHub Pages works). After you push changes, open the app twice to pick them up. Bump `CACHE` in `sw.js` to force an immediate refresh.


## Lift time slot
Home shows a suggested lift window for the day (for example, 9:30 AM to 10:30 AM on Eves, after work on Days, and a short window on weekend Mids). It follows your shift block, the days off between blocks, and the length of the planned session. Rest days say so.

## Leg day (Workout C)
Sessions rotate A, B, C, so a leg day comes up every third session. On the Xceed it is Squat 4, Stiff Leg Dead Lift 3, Leg Extension 3, Standing Hip Extension 3, Calf Raise 3, Bird Dog 2 (about 45 minutes). The how-tos for these lifts come from the Xceed owner's manual (pages 50, 51, 53 and 55). Gym and dumbbell setups get equivalent lifts. Quick Pump is squat, stiff leg dead lift and leg extension.

## Machine setup grouping and the workout list
On the Xceed, lifts that use the same setup are grouped in the plan (lat tower, center cross bar, squat pulley frame), so you reconfigure the machine as few times as possible. Workout A drops from 8 setup changes to 3. Your first lift still goes first, floor work goes last, and Settings has a switch to turn grouping off. The Train tab now lists Workouts A, B and C with their lifts, so you can look through them and start any one of them.

## Short screens and foldables
On short screens (under 600 px tall, such as a folded Galaxy Fold cover screen or an unfolded one with the browser bars showing), Home becomes one scrolling page instead of small scroll boxes. The Start button moves up under the workout title.

## Rest button (V8.24)
A round button sits in the center of the bottom tab bar on the Train screen, so it never scrolls away. Tap it to start a rest timer (120 s after compound lifts, 75 s after isolation work, based on the lift you have open). A ring fills while it counts down, it shows GO with a buzz when time is up, and holding it for about half a second stops it. Finishing a lift starts it automatically. The timer keeps running if you look at another tab.

## Training phases and the Build week (V8.27)
Settings has a Training phase switch. Build is the default.
- **Build:** 4 sessions a week in the order A (upper), C (legs), B (upper), D (arms, delts and back stability), then around again. Every priority muscle is trained in 3 of the 4 sessions, legs once. Send It days are allowed and the app pushes reps and weight.
- **Steady:** your own sessions-a-week setting (default 3), rotating A, B, C. Same as before V8.27.
- **Maintain:** 2 sessions a week, a few fewer sets, never a Send It day, weights held.
- **Deload:** one easy week. About half the sets (the least important lifts are dropped), one rod step lighter, stop with 3-4 reps left, no Send It days. It ends by itself after 7 days and puts you back in the phase you came from. After about 6 weeks in Build or Steady, Settings suggests one.
Sessions are saved with their phase, and a deload week does not count toward progression because it runs as Cruise.
Workout D (Seated Row 3, Lateral Raise 4, Reverse Fly 3, Bicep Curl 3, Hammer Curl 3, Triceps Extension 4, Bird Dog 2) is only in the Build rotation but can be started from the Train tab in any phase.

## Coach voice (V8.28)
The coach has about 215 lines across 22 situations in three voices (Mild, Drill sergeant, Brutal). Home mixes the plain line with lines about today's workout (leg day, arms day), your phase, your week and your streak. A line never repeats two days in a row for the same situation. The weekly card and session review get their own praise and trash talk. It still goes after effort and excuses only, never your body.

## Illustrated animations with muscles (V8.29)
The "Show animation" drawing is now a shaded figure with depth (far arm and leg behind, torso, head, shoes) instead of a stick figure. The main muscle glows orange and gets brighter toward the hard part of the rep, helper muscles glow amber, and a legend under the drawing names them. Squat, Stiff Leg Dead Lift and Calf Raise (and their dumbbell and gym versions) now have animations too. The poses are the same joint data as before, so every lift still works. Muscle assignments live in `SS.ANIM_MUSCLES` in animations.js.

## Commercial gym lifts, custom workouts, rowing (V8.30)
- New equipment kinds: barbell (total lb on the bar), Smith machine (lb of plates), plate-loaded machines like iso-lateral and leg press (lb per side), kettlebells (9 lb steps). 28 new lifts with how-tos; most reuse an existing animation.
- The exercise picker groups lifts by muscle (Back, Chest, Shoulders, Arms, Legs, Core), has search, and filters by Xceed / Gym / Dumbbells / All.
- Train tab: "Create my own workout" (name, pick lifts, sets, reorder, edit, delete). Custom workouts do not change the A, B, C, D rotation.
- "+ Add a lift" on any workout card adds it every time (remove with the x). Inside a session, "+ Add a lift (today only)" and "Swap this lift".
- Cardio: choose Bike or Rower on the Home cardio card. They progress separately (rower starts at 10 min, caps at 20).
- Stored in `S.custom` and `S.addons` (both included in the JSON backup).

## Heavy 5, bigger isolation jumps, felt-too-easy (V8.33)
- Compound lifts with no history use a **Heavy 5** on Send It days: do as many clean reps as you can (aim for about 5). The app estimates your max from reps plus reps left and sets the working weight for the rep range. Any lift has a "Retest my weight" button in a session. Turn it off in Settings.
- Isolation lifts progress in two-step jumps (10 lb per side on the rods) instead of one.
- After a session, tap "Felt too easy" or "Too hard" on any lift (in the review or in Progress, History). The next prescription uses it in any mode, including Cruise.

## Earn a Send It day on work days (V8.34)
On a weekday Days or Mids shift the day starts as Cruise. If your check-in shows 7+ hours of sleep and energy 4 or 5 (and soreness under 4), it upgrades to Send It. The usual brakes still apply (trained yesterday, weekly target, phase cap, knee).

## Warm-up sets and extra sets (V8.35)
- Settings, Warm-up sets: before Heavy 5 tests only (default), before every big lift, or off. Any lift also has "+ Warm-up sets" in the session. A ramp is 40/60/80% of the test weight (3 sets) or 50/75% (2 sets) for a normal lift. They are a checklist, never logged or counted.
- "+ Add a set" and "Remove last set" on any lift in a session.
- Settings, "One extra set on Send It days" adds a set to each lift (still trimmed to your workout time).
