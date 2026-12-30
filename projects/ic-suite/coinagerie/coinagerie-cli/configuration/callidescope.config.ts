import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What coinagerie-cli is held to, measured rather than assumed.
 *
 * Thirteen frames for the stacks from `MeasureCommand.run` down through
 * delivery into the markdown parser, and five callees in `run`, which reads the
 * request, runs it over one project or several, and says what it found.
 *
 * Set **at** what the gate measured rather than above it: a stack at the
 * limit passes, so the number is a starting point to ratchet down from rather
 * than a target to grow into.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 5,
    maximumCallableDepth: 13,
  },
};
