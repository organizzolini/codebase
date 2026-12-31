// 🛠️ Utilities

import { createProjectExecutor } from "@codebase/processes";

import { MarkdownLintService } from "./markdown-lint.service";

/** Runs markdownlint-cli2 over one project, when batching is off or a task stands alone. */
export default createProjectExecutor(MarkdownLintService);
