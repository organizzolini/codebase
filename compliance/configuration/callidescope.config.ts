import { projectDefaults } from "../../configuration/ic-suite/callidescope.config.js";

/**
 * The deepest stack and widest callable measured for compliance.
 *
 * Set at the measured values so either limit can be boundary-tested directly.
 */
export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 9,
    maximumCallableDepth: 8,
  },
};
