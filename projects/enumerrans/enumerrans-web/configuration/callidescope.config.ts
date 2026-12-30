import { projectDefaults } from "@codebase/configuration/callidescope.config";

/**
 * What enumerrans-web is held to, measured rather than assumed.
 *
 * Its deepest call stack is six frames, and the widest callable calls five
 * others. Measured by `nx run enumerrans-web:callidescope-measure:write`, and set **at**
 * what it measured rather than above it: a stack at the limit passes, so this
 * gate is green the day it arrives and the number is a starting point to
 * ratchet down from rather than a target to grow into.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  /**
   * The generated route tree describes a code generator's output rather than
   * anything a person structured, so a depth finding there is not actionable.
   */
  exclude: ["src/routeTree.gen.ts"],
  limits: {
    maximumCallableBreadth: 5,
    maximumCallableDepth: 6,
  },
};
