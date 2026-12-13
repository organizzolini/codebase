import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What codometer-languages is held to, measured rather than assumed.
 *
 * Eleven frames to walk one language's source, and eight callees at the
 * widest callable. `analyze()` once named all twelve analyzers; it now names
 * six, and hands the rest to two private steps that keep its call order.
 *
 * Eight rather than what a run pointed at this package alone reports. The gate
 * widens its trace along the Nx dependency graph, and the wider program
 * resolves more behind each call — so the gate's number is the one written
 * down here, because the gate is the thing that enforces it.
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
