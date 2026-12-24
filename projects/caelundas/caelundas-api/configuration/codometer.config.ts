import {
  applicationBundleInput,
  codometerConfiguration,
  directoryLimits,
} from "@codebase/configuration/codometer.config";

export default {
  ...codometerConfiguration,
  inputs: [applicationBundleInput("caelundas-api")],
  limits: [
    ...directoryLimits,
    // Measured at 11,643 files and 41.39 MB: about 10% above, so a new dependency fails the build.
    { metric: "Application Bundle.files", value: 12800 },
    { metric: "Application Bundle.size", value: "45 MB" },
  ],
};
