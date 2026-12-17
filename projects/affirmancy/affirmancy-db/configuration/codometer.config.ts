import {
  codometerConfiguration,
  customStatisticsFor,
} from "@codebase/configuration/codometer.config";

export default {
  ...codometerConfiguration,
  custom: customStatisticsFor({ maximumBreadth: 12 }),
};
