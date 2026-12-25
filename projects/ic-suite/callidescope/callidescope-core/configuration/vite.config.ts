import path from "node:path";
import { fileURLToPath } from "node:url";

import { createViteLibraryConfig } from "../../../../../configuration/typescript/vite.library.config.ts";

const packageDirectory = path.dirname(
  path.dirname(fileURLToPath(import.meta.url)),
);

export default createViteLibraryConfig({
  bundledPackages: ["@codebase/processes"],
  entry: {
    "src/index": path.resolve(packageDirectory, "src/index.ts"),
    // The script `compareRefs` starts for each side, found through `./side`.
    "src/side": path.resolve(packageDirectory, "src/side.ts"),
  },
  packageDirectory,
});
