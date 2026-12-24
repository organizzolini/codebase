import path from "node:path";

import { createRolldownApplicationConfig } from "../../../../configuration/typescript/rolldown.application.config.ts";

export default createRolldownApplicationConfig({
  entry: {
    "meanderaw-cli.main": "src/meanderaw-cli.main.ts",
    // The draw pool starts its threads by path, beside the source layout.
    "projects/meanderaw/meanderaw-cli/src/worker": "src/worker.ts",
  },
  packageDirectory: path.dirname(import.meta.dirname),
});
