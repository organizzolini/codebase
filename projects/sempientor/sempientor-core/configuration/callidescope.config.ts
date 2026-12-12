import { projectDefaults } from "../../../../configuration/ic-suite/callidescope.config.js";

export default {
  ...projectDefaults,
  // Measured today, so it only descends from here.
  limits: { ...projectDefaults.limits, maximumCallableBreadth: 12 },
};
