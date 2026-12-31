// 🛠️ Utilities

import { createProjectExecutor } from "@codebase/processes";

import { OxfmtService } from "./oxfmt.service";

/** Runs oxfmt over one project, when batching is off or a task stands alone. */
export default createProjectExecutor(OxfmtService);
