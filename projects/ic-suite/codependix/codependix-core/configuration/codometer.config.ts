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
    ...directoryLimitsFor({ broadDirectories: 0 }),
    // Folded limits: boundaries 16 KB, file-imports 32 KB, nestjs-modules 16 KB,
    // nx-projects 12 KB. The highest, never above.
    { metric: "Compiled JavaScript.size", value: "32 KB" },
  ],
};
