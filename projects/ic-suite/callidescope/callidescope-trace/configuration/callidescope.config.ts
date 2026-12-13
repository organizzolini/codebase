import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What callidescope-trace is held to, measured rather than assumed.
 *
 * Eleven frames to build a call graph and measure it. Eight is
 * `CallablesService.describe`, which reads every part of a declaration to name
 * one callable, and is the widest thing here.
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
    maximumCallableDepth: 11,
  },
};
