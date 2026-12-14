// phase-engine.js: training phases. One setting that changes how many sessions a week, how many sets, and how hard.
//   Build    4 sessions a week (A, legs, B, D). Every muscle twice a week. Push for reps and weight.
//   Steady   Your own sessions-a-week setting (default 3). A, B, legs. Progress without chasing it.
//   Maintain 2 sessions a week, about two-thirds of the sets, weights held.
//   Deload   One easy week: half the sets, one step lighter, then it returns to your last phase by itself.
window.SS = window.SS || {};
(function (SS) {
  const STEADY_ORDER = { A: 'B', B: 'C', C: 'A', D: 'A' };
  SS.PHASES = {
    build:    { title: 'Build',    blurb: 'Four sessions a week, so every muscle gets hit twice. Push for more reps and weight. Best while you are sleeping and eating well.', sessions: 4, order: { A: 'C', C: 'B', B: 'D', D: 'A' }, scale: 1, cap: null },
    steady:   { title: 'Steady',   blurb: 'Your own sessions-a-week setting. Workouts A, B and legs in turn. Steady progress without chasing it.', sessions: null, order: STEADY_ORDER, scale: 1, cap: null },
    maintain: { title: 'Maintain', blurb: 'Two sessions a week at the weights you have, with a few fewer sets. Keeps what you built while life is busy.', sessions: 2, order: STEADY_ORDER, scale: 0.67, cap: 'HOLD' },
    deload:   { title: 'Deload',   blurb: 'One easy week: about half the sets, one step lighter, stop well short of failure. It ends by itself after 7 days and puts you back where you were.', sessions: 3, order: STEADY_ORDER, scale: 0.5, cap: 'HOLD' }
  };
  SS.DELOAD_DAYS = 7;
  SS.phase = 'build';
  SS.phaseInfo = () => SS.PHASES[SS.phase] || SS.PHASES.build;
  SS.phaseTarget = userTarget => SS.phaseInfo().sessions || userTarget || 3;
  // Next workout letter after the last one, following this phase's rotation.
  SS.nextWorkout = lastW => (lastW && SS.phaseInfo().order[lastW]) || 'A';
  // Fewer sets in Maintain and Deload, never below 2.
  SS.scaleSets = n => { const k = SS.phaseInfo().scale; return k >= 1 ? n : Math.max(2, Math.round(n * k)); };
  // Deload ends by itself. Returns the phase to use today and whether a deload just ended.
  SS.phaseResolve = (settings, today) => {
    const ph = settings.phase || 'build';
    if (ph === 'deload' && settings.deloadStart && SS.daysBetween(SS.parseYmd(settings.deloadStart), today) >= SS.DELOAD_DAYS)
      return { phase: SS.PHASES[settings.phaseBack] ? settings.phaseBack : 'steady', ended: true };
    return { phase: SS.PHASES[ph] ? ph : 'build', ended: false };
  };
  SS.phaseWeeks = (settings, today) => settings.phaseSince ? Math.floor(SS.daysBetween(SS.parseYmd(settings.phaseSince), today) / 7) + 1 : null;
  // Prescription with the phase applied. Deload eases one step. Maintain holds weights (the engine already holds when mode is not Send It).
  SS.prescribePhase = (name, mode, sessions, today) => {
    const p = SS.prescribe(name, mode, sessions, today);
    if (SS.phase === 'deload' && p.setting != null && !p.bodyweight) {
      const s = SS.stepSetting(p.setting, -1, name);
      if (s != null && s !== p.setting) { p.setting = s; p.note = 'Deload: one step lighter than usual. Stop with 3-4 reps left.'; }
    } else if (SS.phase === 'deload') p.note = 'Deload: easy, smooth reps. Stop with 3-4 reps left.';
    else if (SS.phase === 'maintain' && p.note) p.note = p.note.replace(/^Same setting as last time\./, 'Maintain: same setting as last time.');
    return p;
  };
})(window.SS);
