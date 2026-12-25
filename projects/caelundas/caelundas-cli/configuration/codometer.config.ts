import {
  applicationBundleInput,
  codometerConfiguration,
  compiledJavaScriptTarget,
  directoryLimits,
} from "../../../../configuration/ic-suite/codometer.config.js";

export default {
  ...codometerConfiguration,
  inputs: [
    {
      ...compiledJavaScriptTarget,
      include: ["dist/**/*.js"],
    },
    applicationBundleInput("caelundas-cli"),
  ],
  limits: [
    ...directoryLimits,
    { metric: "Compiled JavaScript.size", value: "384 KB" },
    // Measured at 8,180 files and 28.45 MB, just under these limits, so a new dependency fails the build.
    { metric: "Application Bundle.files", value: 8700 },
    { metric: "Application Bundle.size", value: "30 MB" },
  ],
};
