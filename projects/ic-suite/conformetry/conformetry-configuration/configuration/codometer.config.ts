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
  // Raised to 32 KB for the template pickers, reserved-name rule, and group-locating rule added here.
  limits: [
    ...directoryLimitsFor({ broadDirectories: 0 }),
    { metric: "Compiled JavaScript.size", value: "32 KB" },
  ],
};
