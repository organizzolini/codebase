// 🛠️ Utilities

import { createProjectExecutor } from "@codebase/processes";

import { DependencyCruiserService } from "./dependency-cruiser.service";

/** Runs dependency-cruiser over one project, when batching is off or a task stands alone. */
export default createProjectExecutor(DependencyCruiserService);
