import { readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../../../execution/execution.service";
import { GIT_LOCATION_VARIABLES } from "../../snapshots.constants";
import { ScratchService } from "../scratch/scratch.service";

import {
  DATA_URL_PAYLOAD,
  NATIVE_STACK_MARKER,
  NOTHING_RAN,
  SIDE_NAMES,
  SideOutputError,
  SideRequestError,
  SidesFailedError,
  STDERR_TAIL_CHARACTERS,
  TYPESCRIPT_LOADER,
  TYPESCRIPT_LOADER_NAME,
  UnmeasuredSideError,
  UNSAFE_FLAG,
  VALUED_FLAGS,
} from "./sides.constants";

import type {
  Command,
  ExecutionResult,
} from "../../../execution/execution.types";
import type {
  CommandArguments,
  ExchangeArguments,
  ExchangeResults,
  OutputsArguments,
  ReadArguments,
  RequestArguments,
  Side,
  SideFailure,
  SideResults,
  SideStart,
} from "./sides.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Runs a script for each side of a branch at once.
 */
@Injectable()
/* v8 ignore stop */
export class SidesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly executionService: ExecutionService,
    private readonly scratchService: ScratchService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** This process's safe flags, plus a loader when a TypeScript script has none. */
  private childFlags(script: string): string[] {
    const kept: string[] = [];
    let isValue = false;

    for (const flag of process.execArgv) {
      if (isValue && !flag.startsWith("-")) {
        isValue = false;
        continue;
      }

      const [option = ""] = flag.split("=", 1);
      const name = option.replaceAll("_", "-");

      isValue = option === flag && VALUED_FLAGS.has(name);

      if (!UNSAFE_FLAG.test(name)) {
        kept.push(flag);
      }
    }

    // A loader may be registered inside a `data:` URL, so those are read too.
    const named = [...kept, process.env["NODE_OPTIONS"] ?? ""]
      .join(" ")
      .replaceAll(DATA_URL_PAYLOAD, (_match, payload: string) =>
        Buffer.from(payload, "base64").toString(),
      );

    return script.endsWith(".ts") && !TYPESCRIPT_LOADER_NAME.test(named)
      ? [...kept, ...TYPESCRIPT_LOADER]
      : kept;
  }

  /** How a side's script is started. */
  private commandFor({
    folder,
    nodeFlags,
    script,
    side,
  }: CommandArguments): Command {
    return [
      process.execPath,
      ...this.flagsNotSet(nodeFlags),
      ...this.childFlags(script),
      script,
      path.join(folder, `${side}.request.json`),
      path.join(folder, `${side}.output.json`),
    ];
  }

  /** The flags asked for, less any option NODE_OPTIONS already sets. */
  private flagsNotSet(flags: readonly string[]): string[] {
    // Node reads `_` as `-` in a flag's name, which a space or `=` ends.
    const set = new Set(
      (process.env["NODE_OPTIONS"] ?? "").replaceAll("_", "-").split(/[\s=]+/),
    );

    return flags.filter(
      (flag) => !set.has(String(flag.split("=", 1)[0]).replaceAll("_", "-")),
    );
  }

  /** A value for each side, the before side's taken first. */
  private forEachSide<Value>(take: (side: Side) => Value): Record<Side, Value> {
    const before = take("before");
    const after = take("after");

    return { after, before };
  }

  /** What a failed side printed that its error line leaves out. */
  private leftOut({ failure, stderr, stdout }: ExecutionResult): string {
    if (failure?.signal === undefined) {
      // Standard output is the line's own when nothing else was printed.
      return stderr.trim() === "" ? "" : stdout;
    }

    const [logged = ""] = stderr.split(NATIVE_STACK_MARKER);
    const head = logged.trim().slice(0, -STDERR_TAIL_CHARACTERS);

    return `${stdout}${head && `${head}\n`}`;
  }

  /** A side's output file, checked. */
  private readOutput<Output>({
    folder,
    schema,
    side,
  }: ReadArguments<Output>): Output {
    const file = path.join(folder, `${side}.output.json`);

    return schema.parse(JSON.parse(readFileSync(file, "utf8")));
  }

  /** Each started side's output, or one error naming every side without. */
  private readOutputs<Output>({
    bodies,
    branch,
    folder,
    outputSchema,
    scrub,
  }: OutputsArguments<Output>): ExchangeResults<Output> {
    const unread: [side: Side, reason: string][] = [];
    const outputs = this.forEachSide((side) => {
      let value: Output | undefined;

      try {
        if (bodies[side] !== undefined) {
          const schema =
            typeof outputSchema === "function"
              ? outputSchema(branch[side], side)
              : outputSchema;
          value = this.readOutput({ folder, schema, side });
        }
      } catch (error: unknown) {
        unread.push([side, scrub(String(error))]);
      }

      return value;
    });

    if (unread.length > 0) {
      throw new SideOutputError(unread);
    }

    return outputs;
  }

  /** Throws once both have ended, if either did not exit 0. */
  private requireSuccess(results: SideResults): SideResults {
    const sides: SideFailure[] = [
      ["before", results.before],
      ["after", results.after],
    ];
    const failures = sides.filter(([, { status }]) => status !== 0);

    if (failures.length > 0) {
      throw new SidesFailedError(failures);
    }

    return results;
  }

  /** Passes both sides' logs on, then throws if either failed. */
  private settle(
    results: SideResults,
    scrub: (text: string) => string,
  ): SideResults {
    const scrubbed = this.forEachSide((side) => ({
      ...results[side],
      stderr: scrub(results[side].stderr),
      stdout: scrub(results[side].stdout),
    }));

    for (const result of [scrubbed.before, scrubbed.after]) {
      // A failed side's line of the error holds the rest.
      process.stderr.write(
        result.status === 0
          ? `${result.stdout}${result.stderr}`
          : this.leftOut(result),
      );
    }

    return this.requireSuccess(scrubbed);
  }

  /** Runs both sides at once, from this process's folder, and waits for both. */
  private async spawn(
    starts: Record<Side, SideStart | undefined>,
  ): Promise<SideResults> {
    const run = async (
      start: SideStart | undefined,
    ): Promise<ExecutionResult> =>
      start === undefined
        ? { ...NOTHING_RAN }
        : this.executionService.executeAsync(start.command, {
            env: start.environment,
            replaceEnvironment: true,
          });
    const [before, after] = await Promise.all([
      run(starts.before),
      run(starts.after),
    ]);

    return { after, before };
  }

  /** Takes a folder's path out of a message. */
  private withoutFolder(folder: string): (text: string) => string {
    return (text) => text.replaceAll(`${folder}${path.sep}`, "");
  }

  /** Writes each side's request file. */
  private writeRequests({ bodies, folder, scrub }: RequestArguments): void {
    for (const side of ["before", "after"] as const) {
      try {
        if (bodies[side] !== undefined) {
          const file = path.join(folder, `${side}.request.json`);
          writeFileSync(file, JSON.stringify(bodies[side]));
        }
      } catch (error: unknown) {
        throw new SideRequestError(side, scrub(String(error)));
      }
    }
  }

  // 🌎 Public Methods

  /**
   * Runs a script for each side at once, exchanging JSON files with it.
   * @throws SidesFailedError, SideRequestError or SideOutputError.
   */
  async exchange<Output>({
    branch,
    environmentFor = (_snapshot, environment) => environment,
    nodeFlags = [],
    outputSchema,
    prefix,
    requestFor,
    script,
  }: ExchangeArguments<Output>): Promise<ExchangeResults<Output>> {
    const bodies = {
      after: requestFor(branch.after, "after"),
      before: requestFor(branch.before, "before"),
    };

    if (bodies.after === undefined && bodies.before === undefined) {
      return { after: undefined, before: undefined };
    }

    const folder = this.scratchService.create(prefix);
    const scrub = this.withoutFolder(folder);
    const startOf = (side: Side): SideStart | undefined => {
      if (bodies[side] === undefined) return undefined;

      // A git hook's variables would point a side's git at the real repository.
      const inherited = this.executionService.readEnvironmentWithout(
        GIT_LOCATION_VARIABLES,
      );

      return {
        command: this.commandFor({ folder, nodeFlags, script, side }),
        environment: environmentFor(branch[side], inherited),
      };
    };

    try {
      this.writeRequests({ bodies, folder, scrub });
      // Where this process runs, so relative flags and variables still resolve.
      const results = await this.spawn({
        after: startOf("after"),
        before: startOf("before"),
      });
      this.settle(results, scrub);

      return this.readOutputs({ bodies, branch, folder, outputSchema, scrub });
    } finally {
      rmSync(folder, { force: true, recursive: true });
    }
  }

  /** What each side measured, or one error naming every side that could not. */
  readSides<Outcome extends object, Value>(
    outcomes: ExchangeResults<Outcome>,
    pick: (outcome: Outcome) => undefined | Value,
  ): Record<Side, Value> {
    const failures: string[] = [];
    const { after, before } = this.forEachSide((side) => {
      const outcome = outcomes[side];
      const value = outcome && pick(outcome);

      if (value === undefined) {
        const failure =
          outcome && "failure" in outcome ? outcome.failure : undefined;
        failures.push(
          `❌ ${SIDE_NAMES[side]} could not be measured: ${String(failure)}`,
        );
      }

      return value;
    });

    if (before === undefined || after === undefined) {
      throw new UnmeasuredSideError(failures);
    }

    return { after, before };
  }
}
