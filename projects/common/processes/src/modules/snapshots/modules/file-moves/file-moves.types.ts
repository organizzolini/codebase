// 🏷️ Types

import type { Branch } from "../../snapshots.types";
import type { Moves } from "../project-moves/project-moves.types";

/** What listing the files a branch moved reads. */
export interface ListFileMovesArguments {
  readonly branch: Branch;
  /** Each project's folder before the branch, to the one it has after. */
  readonly projectMoves: Moves;
  /** The folder every path is told from. */
  readonly workingDirectory: string;
}
