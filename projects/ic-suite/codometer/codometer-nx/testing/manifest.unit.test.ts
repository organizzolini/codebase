import path from "node:path";

import { describePluginManifest } from "@codebase/testing";

describePluginManifest({
  executors: ["compare", "measure"],
  name: "@codometer/nx",
  packageDirectory: path.resolve(import.meta.dirname, ".."),
});
