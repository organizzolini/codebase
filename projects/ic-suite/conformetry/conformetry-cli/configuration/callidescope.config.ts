import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What conformetry-cli is held to. Its deepest stack is twenty-three frames:
 * validating a notebook validates each Markdown cell, which compares two
 * Markdown trees. The limit leaves little room above that.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`
 */
export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 8,
    maximumCallableDepth: 24,
  },
};
