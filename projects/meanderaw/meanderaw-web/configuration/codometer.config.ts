import {
  clientInputs,
  codometerConfiguration,
} from "@codebase/configuration/codometer.config";

export default {
  ...codometerConfiguration,
  inputs: clientInputs,
  // Each size sits two rungs above its first measurement, to catch runaway growth.
  limits: [
    ...codometerConfiguration.limits,
    { metric: "Client entry JavaScript.size", value: "256 KB" },
    { metric: "Client route JavaScript.size", value: "256 KB" },
    { metric: "Client CSS.size", value: "64 KB" },
  ],
};
