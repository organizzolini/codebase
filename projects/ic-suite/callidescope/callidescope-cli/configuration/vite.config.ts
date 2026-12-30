import path from "node:path";
import { fileURLToPath } from "node:url";

import { createViteLibraryConfig } from "../../../../../configuration/typescript/vite.library.config.ts";

const packageDirectory = path.dirname(
  path.dirname(fileURLToPath(import.meta.url)),
);

export default createViteLibraryConfig({
  bundledPackages: ["@codebase/processes"],
  entry: {
    "src/callidescope-cli.main": path.resolve(
      packageDirectory,
      "src/callidescope-cli.main.ts",
    ),
    "src/index": path.resolve(packageDirectory, "src/index.ts"),
  },
  packageDirectory,
});
