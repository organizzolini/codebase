import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What coinagerie-core is held to, measured rather than assumed.
 *
 * Thirteen frames in the deepest stack, which now comes from the run: from
 * `RunService` through the output layer's glossary parser down to the error
 * it raises. Nine callees in the tokenizer that reads the most syntax.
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
  // Before the fold: languages breadth 9, depth 6; vocabulary breadth 7, depth 7.
  // After the fold: breadth 9, depth 7. After the run moved in from the cli
  // (breadth 5, depth 13): breadth 9 and depth 13, the highest any folded
  // package already had.
  limits: {
    maximumCallableBreadth: 9,
    maximumCallableDepth: 13,
  },
};
