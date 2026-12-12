import {
  codometerConfiguration,
  compiledJavaScriptTarget,
  directoryLimitsFor,
} from "../../../../../configuration/ic-suite/codometer.config.js";

export default {
  ...codometerConfiguration,
  inputs: [
    {
      ...compiledJavaScriptTarget,
      include: ["dist/**/*.js"],
    },
  ],
  limits: [
    ...directoryLimitsFor({ broadDirectories: 3 }),
    { metric: "Compiled JavaScript.size", value: "48 KB" },
  ],
};
