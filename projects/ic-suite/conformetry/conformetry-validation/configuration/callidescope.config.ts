import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What conformetry-validation is held to, measured rather than assumed.
 *
 * One frame, the least a limit can say: no stack is rooted in this package.
 * `ValidationService.validate` is always called by a host, `conformetry-cli`
 * or `conformetry-nx`, so each stack through it is charged to the host that
 * roots it and judged by that host's own limit. This file used to declare
 * thirteen, which no stack owned here ever reached.
 *
 * Seven callees at the widest, in the comparison that reports the difference.
 * It had ten until `ValidationService.validate` handed assembling the run's
 * result to a private step.
 *
 * Measured by a run scoped to this project and its dependency closure, and set
 * **at** what it measured rather than above it: a callable at the limit
 * passes, so this gate is green the day it arrives and the number is a
 * starting point to ratchet down from rather than a target to grow into.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 7,
    maximumCallableDepth: 1,
  },
};
