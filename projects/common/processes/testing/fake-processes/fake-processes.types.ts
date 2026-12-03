// 🏷️ Types

import type { Command, ExecutionOptions } from "../../src/index";

/** One command a fake execution service ran, and the options it was given. */
export interface FakeExecutionCall {
  readonly command: Command;
  readonly options: ExecutionOptions | undefined;
}
