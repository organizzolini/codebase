import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What codependix-nx is held to, measured rather than assumed.
 *
 * Fifteen frames from an executor, which runs codependix in-process, into the
 * run in `codependix-core`: the executor, then the fourteen frames of the
 * run's deepest stack, which walks a Python project's import statements. Five
 * callees at the widest, in the batch executor, which opens a context, plans
 * the batch, runs each planned run, settles its verdicts, and prints the
 * failures.
 *
 * The executors call the run themselves, since a helper between them and the
 * run would make the stack sixteen deep.
 *
 * Set **at** what the gate measured rather than above it: a stack at the
 * limit passes, so the number is a starting point to ratchet down from rather
 * than a target to grow into.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  // Before running in-process: breadth 5, depth 6. After: breadth 5, depth 15,
  // never above the highest of the packages that held this run: `codependix-cli`
  // (breadth 7, depth 15) before it moved, then `codependix-core` (8, 12).
  limits: {
    maximumCallableBreadth: 5,
    maximumCallableDepth: 15,
  },
};
