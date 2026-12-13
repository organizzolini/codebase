import { coinagerieConfiguration } from "../../../../configuration/ic-suite/coinagerie.config.js";

export default {
  ...coinagerieConfiguration,
  exclude: {
    ...coinagerieConfiguration.exclude,
    // The rendered dictionary and summaries hold invented coinages and hashed file names, not this project's words.
    paths: ["output/dictionary.md", "output/surveys/**"],
  },
};
