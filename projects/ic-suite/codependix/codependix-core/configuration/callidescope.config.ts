import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What codependix-core is held to, measured rather than assumed.
 *
 * Fourteen frames at the deepest, in the run moved here from codependix-cli,
 * which allowed fifteen for the same stacks. Eight callees at the widest, in
 * the file-imports and Nx project graph walks.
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
  // Folded limits, breadth/depth: boundaries 7/12, file-imports 8/8,
  // nestjs-modules 7/5, nx-projects 8/4; depth 14 for the run from the cli (15).
  limits: {
    maximumCallableBreadth: 8,
    maximumCallableDepth: 14,
  },
};
