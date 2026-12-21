import path from "node:path";

import { createRolldownApplicationConfig } from "../../../../configuration/typescript/rolldown.application.config.ts";

export default createRolldownApplicationConfig({
  entry: { "enumerunt-api": "src/enumerunt-api.ts" },
  // The database module loads its migrations by glob.
  globbedDirectories: ["projects/enumerunt/enumerunt-db/migrations"],
  packageDirectory: path.dirname(import.meta.dirname),
});
