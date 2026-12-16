import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What coinagerie-interface is held to.
 *
 * One, because the package is empty: it exports nothing and calls nothing yet.
 * The first ticket that adds behavior measures it and raises these numbers to
 * what that code does, set **at** the measurement rather than above it.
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
