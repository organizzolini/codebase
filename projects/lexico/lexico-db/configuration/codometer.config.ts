import {
  codometerConfiguration,
  compiledJavaScriptTarget,
  directoryLimitsFor,
} from "@codebase/configuration/codometer.config";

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
    { metric: "Compiled JavaScript.size", value: "64 KB" },
  ],
};
