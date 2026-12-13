import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What codometer-output is held to, measured rather than assumed.
 *
 * Seven is the widest callable. `MarkdownService.buildBadgeGroups`, which
 * assembled a badge for every measure a report holds and named sixteen
 * callables, now names seven and hands each run of groups to a private step.
 * It is written down here so that narrowing it shows up as a change to this
 * line rather than as nothing at all.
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
    maximumCallableBreadth: 7,
    maximumCallableDepth: 11,
  },
};
