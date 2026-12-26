import path from "node:path";

import { createRolldownApplicationConfig } from "../../../../configuration/typescript/rolldown.application.config.ts";

export default createRolldownApplicationConfig({
  entry: { "lexico-cli.main": "src/lexico-cli.main.ts" },
  // Every migration ships, whether or not a module imports it.
  globbedDirectories: ["projects/lexico/lexico-db/migrations"],
  packageDirectory: path.dirname(import.meta.dirname),
});
