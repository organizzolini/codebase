import path from "node:path";

import { describePluginManifest } from "@codebase/testing";

describePluginManifest({
  executors: ["compare", "measure"],
  name: "@coinagerie/nx",
  packageDirectory: path.resolve(import.meta.dirname, ".."),
});
