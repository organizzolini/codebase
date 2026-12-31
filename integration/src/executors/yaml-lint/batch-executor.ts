// 🛠️ Utilities

import { createBatchExecutor } from "@codebase/processes";

import { YamlLintService } from "./yaml-lint.service";

/** Judges every yaml-lint task Nx batched, each passing, failing and caching by itself. */
export default createBatchExecutor(YamlLintService);
