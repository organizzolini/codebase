import {
  codometerConfiguration,
  compiledJavaScriptTarget,
  customStatisticsFor,
  directoryLimits,
} from "../../../../../configuration/ic-suite/codometer.config.js";

export default {
  ...codometerConfiguration,
  custom: customStatisticsFor({ maximumBreadth: 10 }),
  inputs: [
    {
      ...compiledJavaScriptTarget,
      include: ["dist/**/*.js"],
    },
  ],
  limits: [
    ...directoryLimits,
    { metric: "Compiled JavaScript.size", value: "24 KB" },
  ],
};
