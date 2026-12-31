// 🛠️ Utilities

import { createBatchExecutor } from "@codebase/processes";

import { OxlintService } from "./oxlint.service";

/** Judges every oxlint task Nx batched, each passing, failing and caching by itself. */
export default createBatchExecutor(OxlintService);
