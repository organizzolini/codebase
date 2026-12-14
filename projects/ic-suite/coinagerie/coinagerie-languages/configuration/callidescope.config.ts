import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What coinagerie-languages is held to, measured rather than assumed.
 *
 * Four frames from the registered TypeScript tokenizer down through the
 * syntax-tree walk to the check for a quoted key, and three callees in the
 * YAML tokenizer, the widest callable.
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
    maximumCallableBreadth: 3,
    maximumCallableDepth: 4,
  },
};
