import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What codependix-core is held to, measured rather than assumed.
 *
 * Twelve frames at the deepest, in the boundary check: a rule, the graph it is
 * judged against, and the edges and cycles that broke it. Eight callees at the
 * widest, in the file-imports and Nx project graph walks.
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
  // nestjs-modules 7/5, nx-projects 8/4. The highest of each, never above.
  limits: {
    maximumCallableBreadth: 8,
    maximumCallableDepth: 12,
  },
};
