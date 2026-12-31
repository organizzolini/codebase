// 🛠️ Utilities

import { createBatchExecutor } from "@codebase/processes";

import { KnipService } from "./knip.service";

/** Judges every knip task Nx batched, each passing, failing and caching by itself. */
export default createBatchExecutor(KnipService);
