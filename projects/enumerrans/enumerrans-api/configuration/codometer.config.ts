import {
  applicationBundleInput,
  codometerConfiguration,
} from "@codebase/configuration/codometer.config";

export default {
  ...codometerConfiguration,
  inputs: [applicationBundleInput("enumerrans-api")],
  limits: [
    ...codometerConfiguration.limits,
    // Measured at 11,267 files and 34.76 MB: about 10% above, so a new dependency fails the build.
    { metric: "Application Bundle.files", value: 12400 },
    { metric: "Application Bundle.size", value: "38 MB" },
  ],
};
