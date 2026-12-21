import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What codependix-interface is held to, measured rather than assumed.
 *
 * One frame, and one is generous: this package is the spine's contracts leaf
 * and declares no callable at all. The numbers are the smallest a gate
 * accepts rather than a measurement of anything, and the day either one has
 * to move is the day a service arrived in a package that may not hold one.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 1,
    maximumCallableDepth: 1,
  },
};
