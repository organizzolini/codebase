import {
  codometerConfiguration,
  compiledJavaScriptTarget,
  customStatisticsFor,
  directoryLimits,
} from "../../../../configuration/ic-suite/codometer.config.js";

export default {
  ...codometerConfiguration,
  custom: customStatisticsFor({ maximumBreadth: 11 }),
  inputs: [
    {
      ...compiledJavaScriptTarget,
      include: ["dist/**/*.js"],
    },
  ],
  // 🎯 One rung above 192 KB, where the hardcoded historical corpus put it. The
  // ladder roughly doubles (6, 12, 32, 128, 192, 256, 384) and 256 leaves real
  // headroom; expected to shrink once ticket #819 retires the procedural motifs.
  limits: [
    ...directoryLimits,
    { metric: "Compiled JavaScript.size", value: "256 KB" },
  ],
};
