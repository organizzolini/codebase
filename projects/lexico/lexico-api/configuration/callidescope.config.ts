import { projectDefaults } from "@codebase/configuration/callidescope.config";

export default {
  ...projectDefaults,
  // Measured today, so it only descends from here.
  limits: { ...projectDefaults.limits, maximumCallableBreadth: 11 },
};
