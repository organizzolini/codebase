// 🛠️ Utilities

import { createBatchExecutor } from "@codebase/processes";

import { MarkdownLintService } from "./markdown-lint.service";

/** Judges every markdown-lint task Nx batched, each passing, failing and caching by itself. */
export default createBatchExecutor(MarkdownLintService);
