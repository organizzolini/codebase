// 🛠️ Utilities

import { createBatchExecutor } from "@codebase/processes";

import { OxfmtService } from "./oxfmt.service";

/** Judges every oxfmt task Nx batched, each passing, failing and caching by itself. */
export default createBatchExecutor(OxfmtService);
