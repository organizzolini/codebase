import { projectDefaults } from "../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What caelundas is held to, measured rather than assumed.
 *
 * Sixteen frames down `DetectEventsCommand.run`, the astronomical-event
 * detection pipeline this application exists to run. Eight is the widest
 * callable: `AnnualSolarCycleEventsService.getSpringEvents` and the rest of
 * the eight-callee set each name the steps of one fixed sequence, so a
 * ninth callee is a callable to split into named steps.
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
    maximumCallableDepth: 16,
  },
};
