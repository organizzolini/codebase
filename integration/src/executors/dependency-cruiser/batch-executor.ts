// 🛠️ Utilities

import { createBatchExecutor } from "@codebase/processes";

import { DependencyCruiserService } from "./dependency-cruiser.service";

/** Judges every dependency-cruiser task Nx batched, each passing, failing and caching by itself. */
export default createBatchExecutor(DependencyCruiserService);
