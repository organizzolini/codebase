import path from "node:path";

import { describePluginManifest } from "@codebase/testing";

describePluginManifest({
  executors: ["validate"],
  generators: ["sync"],
  name: "@conformetry/nx",
  packageDirectory: path.resolve(import.meta.dirname, ".."),
});
