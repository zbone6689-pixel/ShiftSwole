# ShiftSwole

Built for Shift Workers. A personal coaching app that tells you **when** to train, **how** to train and **how hard**, based on your real shift calendar, how you slept and how your knee feels.

Install, open, train. No account, no server: everything is stored on your phone.

## How it decides

- **When**: your D Team calendar (`schedule-data.js`) gives today's shift and where you are in the block. Eves mornings and the middle days off are your push days. Mids and Days weeks are hold days. The first day off after nights is rest.
- **How hard**: four modes. `PUSH` tries to add reps or one rod step, `HOLD` repeats last settings and stops 2-3 reps short, `MIN` is three lifts and two sets, `REST` is recovery. A 10-second check-in (sleep, energy, soreness, knee) can only turn the dial down.
- **How**: two full-body workouts (A and B) alternate. Exercises that load the knee are removed automatically when the knee is sore, swollen or bad.
- **Progression**: double progression on the Bowflex Xceed rod setting (steps of 5 lb per side). Hit the top of the rep range on every set with a rep in reserve and the next push session goes up one step.

## Files

| File | Job |
|---|---|
| `index.html`, `style.css` | Layout and look |
| `app.js` | Screens, storage, buttons |
| `schedule-data.js` | Your calendar, one letter per day (M Mids, D Days, E Eves, O Off) |
| `schedule-engine.js` | Shift hours, blocks, training windows |
| `exercise-database.js` | Exercises, rep ranges, knee load, workouts A and B |
| `equipment-profiles.js` | Xceed rods and settings |
| `coach-engine.js` | Mode picker, session builder, progression, records, weight trend |
| `nutrition-engine.js` | Meal timing hints by shift |
| `sw.js`, `manifest.webmanifest` | Install and offline support |

## Adding next year's calendar

Open `schedule-data.js` and add a line to `SS.SCHEDULE`, for example `2028: '...'`: one character per day from January 1, 365 characters (366 in a leap year), using M, D, E and O. A day with no calendar shows "No schedule" and you can still set it by hand with "Change today".

## Your data

Sessions, weights and settings live in your browser's storage. Use Settings, then Export backup, now and then. Importing a backup restores everything.

## Deploying

Serve the folder as static files (GitHub Pages works). After you push changes, open the app twice to pick them up. Bump `CACHE` in `sw.js` to force an immediate refresh.
