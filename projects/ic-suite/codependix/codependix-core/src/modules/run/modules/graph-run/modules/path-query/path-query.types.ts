// 🏷️ Types

import type { GraphRunContext } from "../../../run-context/run-context.types";

/** Arguments for executing a path query. */
export interface PathQueryArguments {
  context: GraphRunContext;
  from: string;
  to: string;
}
