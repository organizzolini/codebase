import { projectDefaults } from "../../configuration/ic-suite/callidescope.config.js";

/**
 * What deployment is held to, measured rather than assumed.
 *
 * A starting point, set at the defaults until the commands exist to measure;
 * each number is a limit to ratchet down from, never a target to grow into.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 8,
    maximumCallableDepth: 6,
  },
};
