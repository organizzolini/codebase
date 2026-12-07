import { projectDefaults } from "../../../../configuration/ic-suite/callidescope.config.js";

export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 7,
    maximumCallableDepth: 7,
  },
};
