import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { overrideEnvironment } from "./environment.utilities";

// 🌎 Public Functions

/**
 * Gives node processes the test starts a TypeScript loader, whatever their folder.
 */
export function loadTypescriptInChildren(tsconfig: string): void {
  const require = createRequire(import.meta.url);
  // Its `./esm` export answers `import` alone, so the main entry is resolved.
  const loader = pathToFileURL(
    path.resolve(require.resolve("@swc-node/register"), "../esm/esm.mjs"),
  );
  // Registered by path: `esm-register` would look it up from the working folder.
  const registration = `import{register}from"node:module";register("${loader.href}")`;

  overrideEnvironment({
    NODE_OPTIONS: `--import=data:text/javascript;base64,${Buffer.from(registration).toString("base64")}`,
    SWC_NODE_PROJECT: tsconfig,
  });
}

// 🔏 Private Functions
