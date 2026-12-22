import path from "node:path";

import { createRolldownApplicationConfig } from "../../../../configuration/typescript/rolldown.application.config.ts";

export default createRolldownApplicationConfig({
  entry: { "enumerrans-cli.main": "src/enumerrans-cli.main.ts" },
  // The database module loads its migrations by glob.
  globbedDirectories: ["projects/enumerrans/enumerrans-db/migrations"],
  packageDirectory: path.dirname(import.meta.dirname),
});
