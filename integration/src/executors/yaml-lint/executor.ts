// 🛠️ Utilities

import { createProjectExecutor } from "@codebase/processes";

import { YamlLintService } from "./yaml-lint.service";

/** Runs yamllint over one project, when batching is off or a task stands alone. */
export default createProjectExecutor(YamlLintService);
