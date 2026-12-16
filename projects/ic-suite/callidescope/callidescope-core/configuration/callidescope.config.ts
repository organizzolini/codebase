import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What callidescope-core is held to, measured rather than assumed.
 *
 * Thirteen frames deep, in the run moved here from callidescope-cli, which
 * allowed fifteen for the same stacks. Nine is `CallablesService.describe`,
 * which reads every part of a declaration to name one callable.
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
    maximumCallableBreadth: 9,
    maximumCallableDepth: 13,
  },
};
