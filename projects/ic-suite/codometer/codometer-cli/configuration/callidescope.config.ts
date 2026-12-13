import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What codometer-cli is held to, measured rather than assumed.
 *
 * Ratcheted down from sixteen and eleven, which is what the host measured
 * while it still held the measurement, limits, delivery and report modules.
 * Those left for `@codometer/measurement` and `@codometer/output`, and the
 * host kept only the command that composes them — so fifteen and nine are what
 * a scoped run now reports. `MeasureCommand.measureDirectory` then dropped to
 * eight callees, so breadth is gated at eight.
 *
 * Measured by a run scoped to this project and its dependency closure, and set
 * **at** what it measured rather than above it: a stack at the limit passes, so
 * this gate is green the day it arrives and the number is a starting point to
 * ratchet down from rather than a target to grow into.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 8,
    maximumCallableDepth: 15,
  },
};
