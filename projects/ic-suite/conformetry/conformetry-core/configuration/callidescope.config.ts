import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What conformetry-core is held to, measured rather than assumed.
 *
 * Eleven callees at the widest, the highest of the three folded packages'
 * own limits. Fourteen frames deep, in the run moved here from conformetry-cli,
 * which allowed fifteen for the same stacks:
 *   before: generation breadth 4, depth 8; languages 11, 13; validation 10, 13
 *   after:  breadth 11, depth 14
 *
 * Measured by a run scoped to this project and its dependency closure, and set
 * **at** what it measured rather than above it: a stack or a callable at either
 * limit passes, so this gate is green the day it arrives and each number is a
 * starting point to ratchet down from rather than a target to grow into.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 11,
    maximumCallableDepth: 14,
  },
};
