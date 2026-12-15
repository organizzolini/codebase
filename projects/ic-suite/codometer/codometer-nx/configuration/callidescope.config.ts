import { projectDefaults } from "../../../../../configuration/ic-suite/callidescope.config.js";

/**
 * Sixteen frames: an executor, `measureTask`, then the fourteen of the run's
 * deepest stack in `codometer-core`. Four callees at the widest.
 */
export default {
  ...projectDefaults,
  // Before running in-process: depth 17 (the workspace default), no breadth
  // limit. Now set at what the gate measures: the run's fourteen frames
  // come from `codometer-core`, which holds depth 14.
  limits: {
    maximumCallableBreadth: 4,
    maximumCallableDepth: 16,
  },
};
