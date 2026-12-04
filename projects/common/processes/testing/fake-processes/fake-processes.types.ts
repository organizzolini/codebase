// 🏷️ Types

import type { Command, ExecutionOptions } from "../../src/index";

/** One command a fake ran, with its options. */
export interface FakeExecutionCall {
  readonly command: Command;
  readonly options: ExecutionOptions | undefined;
}
