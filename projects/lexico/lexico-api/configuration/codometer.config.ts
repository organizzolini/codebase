import {
  applicationBundleInput,
  codometerConfiguration,
} from "@codebase/configuration/codometer.config";

export default {
  ...codometerConfiguration,
  inputs: [applicationBundleInput("lexico-api")],
  limits: [
    ...codometerConfiguration.limits,
    // Measured at 14,212 files and 71.81 MB: about 10% above, so a new dependency fails the build.
    { metric: "Application Bundle.files", value: 15600 },
    { metric: "Application Bundle.size", value: "79 MB" },
  ],
};
