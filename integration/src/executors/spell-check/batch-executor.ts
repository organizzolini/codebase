// 🛠️ Utilities

import { createBatchExecutor } from "@codebase/processes";

import { SpellCheckService } from "./spell-check.service";

/** Judges every spell-check task Nx batched, each passing, failing and caching by itself. */
export default createBatchExecutor(SpellCheckService);
