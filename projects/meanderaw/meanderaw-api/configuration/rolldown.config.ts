import path from "node:path";

import { createRolldownApplicationConfig } from "../../../../configuration/typescript/rolldown.application.config.ts";

export default createRolldownApplicationConfig({
  entry: { "meanderaw-api": "src/meanderaw-api.ts" },
  packageDirectory: path.dirname(import.meta.dirname),
});
