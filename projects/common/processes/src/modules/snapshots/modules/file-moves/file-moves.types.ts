// 🏷️ Types

import type { Branch } from "../../snapshots.types";

/** What listing the files a branch moved reads. */
export interface ListFileMovesArguments {
  readonly branch: Branch;
  /** Each project's folder before the branch, to the one it has after. */
  readonly projectMoves: ReadonlyMap<string, string>;
  /** The folder every path is told from. */
  readonly workingDirectory: string;
}
