import { projectDefaults } from "../../../../configuration/ic-suite/callidescope.config.js";

export default {
  ...projectDefaults,
  limits: {
    ...projectDefaults.limits,
    maximumCallableBreadth: 8,
    maximumCallableDepth: 16,
  },
};
