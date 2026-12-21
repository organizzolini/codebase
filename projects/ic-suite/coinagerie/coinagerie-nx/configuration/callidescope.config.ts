import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What coinagerie-nx is held to, measured rather than assumed.
 *
 * Thirteen frames from an executor, which runs coinagerie in-process, into
 * the run in `coinagerie-core`: the executor, then the twelve frames of the
 * run's deepest stack. Seven callees in the batch executor, which opens a
 * context, runs each group, settles its verdicts, closes the context, and
 * prints the failures.
 *
 * The executors call the run themselves, since a helper between them and
 * the run would make the stack fourteen deep.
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
  // Before running in-process: breadth 4, depth 6. After: breadth 7, depth 13,
  // never above the highest `coinagerie-core` holds (breadth 9, depth 13),
  // which owns the code these stacks now reach.
  limits: {
    maximumCallableBreadth: 7,
    maximumCallableDepth: 13,
  },
};
