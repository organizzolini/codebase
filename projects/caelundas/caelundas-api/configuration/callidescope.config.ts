import { projectDefaults } from "@codebase/configuration/callidescope.config";

export default {
  ...projectDefaults,
  // Measured at 8 (MetricsReadService.findMetrics, SkyfieldSvgService.build); one lower fails.
  limits: { ...projectDefaults.limits, maximumCallableBreadth: 8 },
};
