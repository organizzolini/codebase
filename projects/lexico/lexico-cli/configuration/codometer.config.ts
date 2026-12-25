import {
  codometerConfiguration,
  compiledJavaScriptTarget,
  directoryLimits,
} from "../../../../configuration/ic-suite/codometer.config.js";

export default {
  ...codometerConfiguration,
  inputs: [
    // The bundle the image ships, without its installed packages.
    {
      ...compiledJavaScriptTarget,
      directory: "../../../dist/lexico-cli",
      include: ["**/*.js"],
    },
  ],
  limits: [
    ...directoryLimits,
    { metric: "Compiled JavaScript.size", value: "256 KB" },
  ],
};
