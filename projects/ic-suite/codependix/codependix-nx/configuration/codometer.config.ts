import {
  codometerConfiguration,
  customStatisticsFor,
} from "../../../../../configuration/ic-suite/codometer.config.js";

export default {
  ...codometerConfiguration,
  custom: customStatisticsFor({ maximumBreadth: 11 }),
};
