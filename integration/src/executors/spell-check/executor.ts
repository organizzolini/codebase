// 🛠️ Utilities

import { createProjectExecutor } from "@codebase/processes";

import { SpellCheckService } from "./spell-check.service";

/** Runs cspell over one project, when batching is off or a task stands alone. */
export default createProjectExecutor(SpellCheckService);
