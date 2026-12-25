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
    { metric: "Client entry JavaScript.size", value: "512 KB" },
    { metric: "Client route JavaScript.size", value: "1536 KB" },
    { metric: "Client CSS.size", value: "96 KB" },
  ],
  // GraphQL Code Generator writes these; the root ignore file is anchored to the
  // repository, so it matches nothing from here and the exclusion is restated.
  exclude: ["src/graphql/generated/**"],
};
