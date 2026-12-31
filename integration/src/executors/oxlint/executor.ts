// 🛠️ Utilities

import { createProjectExecutor } from "@codebase/processes";

import { OxlintService } from "./oxlint.service";

/** Runs oxlint over one project, when batching is off or a task stands alone. */
export default createProjectExecutor(OxlintService);
