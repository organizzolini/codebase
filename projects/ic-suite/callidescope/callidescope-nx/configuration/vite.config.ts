import path from "node:path";
import { fileURLToPath } from "node:url";

import { createViteLibraryConfig } from "../../../../../configuration/typescript/vite.library.config.ts";

const packageDirectory = path.dirname(
  path.dirname(fileURLToPath(import.meta.url)),
);

export default createViteLibraryConfig({
  bundledPackages: ["@codebase/processes"],
  entry: {
    "src/executors/breadth/executor": path.resolve(
      packageDirectory,
      "src/executors/breadth/executor.ts",
    ),
    "src/executors/compare/executor": path.resolve(
      packageDirectory,
      "src/executors/compare/executor.ts",
    ),
    "src/executors/depth/executor": path.resolve(
      packageDirectory,
      "src/executors/depth/executor.ts",
    ),
    "src/executors/measure/batch-executor": path.resolve(
      packageDirectory,
      "src/executors/measure/batch-executor.ts",
    ),
    "src/executors/measure/executor": path.resolve(
      packageDirectory,
      "src/executors/measure/executor.ts",
    ),
    "src/index": path.resolve(packageDirectory, "src/index.ts"),
  },
  packageDirectory,
});
