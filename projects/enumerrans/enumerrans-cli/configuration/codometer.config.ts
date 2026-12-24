import {
  applicationBundleInput,
  codometerConfiguration,
  directoryLimits,
} from "../../../../configuration/ic-suite/codometer.config.js";

export default {
  ...codometerConfiguration,
  inputs: [applicationBundleInput("enumerrans-cli")],
  limits: [
    ...directoryLimits,
    // Measured at 7,402 files and 19.88 MB: about 10% above, so a new dependency fails the build.
    { metric: "Application Bundle.files", value: 8100 },
    { metric: "Application Bundle.size", value: "22 MB" },
  ],
};
