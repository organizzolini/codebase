import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../../../execution/execution.service";

import { NOTHING_RAN, SidesFailedError } from "./sides.constants";

import type { ExecutionResult } from "../../../execution/execution.types";
import type { Snapshot } from "../../snapshots.types";
import type { RunArguments, SideResults } from "./sides.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Runs a command for each side of a branch at once, each in its own child process.
 */
@Injectable()
/* v8 ignore stop */
export class SidesService {
  // 🏗 Dependency Injection

  constructor(private readonly executionService: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Asks the callbacks for a side's command now, and returns what starts it. */
  private prepare(
    side: Snapshot,
    { branch, command, directory, environment }: RunArguments,
  ): () => Promise<ExecutionResult> {
    const line = command(side);

    const variables = line === undefined ? {} : { ...environment?.(side) };

    // The checkout, as a snapshot cannot resolve what `NODE_OPTIONS` names.
    return async () =>
      line === undefined
        ? { ...NOTHING_RAN }
        : this.executionService.executeAsync(line, {
            cwd: directory ?? branch.root,
            env: variables,
          });
  }

  // 🌎 Public Methods

  /**
   * Waits for both commands to end, so the snapshots are then safe to remove.
   * @throws SidesFailedError when either does not exit 0.
   */
  async run(sides: RunArguments): Promise<SideResults> {
    // Both prepared before either starts, so a throwing callback leaves no child.
    const startBefore = this.prepare(sides.branch.before, sides);
    const startAfter = this.prepare(sides.branch.after, sides);
    const [before, after] = await Promise.all([startBefore(), startAfter()]);
    const results: [string, ExecutionResult][] = [
      ["before", before],
      ["after", after],
    ];
    const failures = results.filter(([, { status }]) => status !== 0);

    if (failures.length > 0) {
      throw new SidesFailedError(failures);
    }

    return { after, before };
  }
}
