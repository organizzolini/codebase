// 🛠️ Utilities

import { createProjectExecutor } from "@codebase/processes";

import { KnipService } from "./knip.service";

/** Runs knip over one project, when batching is off or a task stands alone. */
export default createProjectExecutor(KnipService);
