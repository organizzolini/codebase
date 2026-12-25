import {
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../../../execution/execution.service";
import { InvalidPrefixError, PATH_SEPARATOR } from "../../snapshots.constants";

import {
  DATA_URL_PAYLOAD,
  NOTHING_RAN,
  SideOutputError,
  SideRequestError,
  SidesFailedError,
  TYPESCRIPT_LOADER,
  TYPESCRIPT_LOADER_NAME,
  UNSAFE_FLAG,
  VALUED_FLAGS,
} from "./sides.constants";

import type {
  Command,
  ExecutionResult,
} from "../../../execution/execution.types";
import type { Snapshot } from "../../snapshots.types";
import type {
  CommandArguments,
  ExchangeArguments,
  ExchangeResults,
  OutputsArguments,
  ReadArguments,
  RequestArguments,
  RunArguments,
  SideFailure,
  SideResults,
  SpawnArguments,
} from "./sides.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Runs a command or a script for each side of a branch at once.
 */
@Injectable()
/* v8 ignore stop */
export class SidesService {
  // 🏗 Dependency Injection

  constructor(private readonly executionService: ExecutionService) {}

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
  private commandFor({ folder, script, side }: CommandArguments): Command {
    return [
      process.execPath,
      ...this.childFlags(script),
      script,
      path.join(folder, `${side}.request.json`),
      path.join(folder, `${side}.output.json`),
    ];
  }

  /** Asks the callbacks for a side's command now, and returns what starts it. */
  private prepare(
    side: Snapshot,
    { branch, command, directory, environment }: SpawnArguments,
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
    output,
    scrub,
  }: OutputsArguments<Output>): ExchangeResults<Output> {
    const unread: [side: "after" | "before", reason: string][] = [];
    const read = (side: "after" | "before"): Output | undefined => {
      let value: Output | undefined;

      try {
        if (bodies[side] !== undefined) {
          const schema =
            typeof output === "function" ? output(branch[side]) : output;
          value = this.readOutput({ folder, schema, side });
        }
      } catch (error: unknown) {
        unread.push([side, scrub(String(error))]);
      }

      return value;
    };
    const before = read("before");
    const after = read("after");

    if (unread.length > 0) {
      throw new SideOutputError(unread);
    }

    return { after, before };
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
    const clean = (result: ExecutionResult): ExecutionResult => ({
      ...result,
      stderr: scrub(result.stderr),
      stdout: scrub(result.stdout),
    });
    const scrubbed = {
      after: clean(results.after),
      before: clean(results.before),
    };

    for (const result of [scrubbed.before, scrubbed.after]) {
      // A failed side's line of the error holds the rest.
      process.stderr.write(
        result.status === 0
          ? `${result.stdout}${result.stderr}`
          : SidesFailedError.leftOut(result),
      );
    }

    return this.requireSuccess(scrubbed);
  }

  /** Runs both commands at once, and waits for both. */
  private async spawn(sides: SpawnArguments): Promise<SideResults> {
    // Both prepared before either starts, so a throwing callback leaves no child.
    const startBefore = this.prepare(sides.branch.before, sides);
    const startAfter = this.prepare(sides.branch.after, sides);
    const [before, after] = await Promise.all([startBefore(), startAfter()]);

    return { after, before };
  }

  /** Takes a folder's path out of a message. */
  private withoutFolder(folder: string): (text: string) => string {
    // The real path first, as a link's holds the other within it.
    const roots = [realpathSync(folder), folder];

    return (text) =>
      roots.reduce(
        (scrubbed, root) => scrubbed.replaceAll(`${root}${path.sep}`, ""),
        text,
      );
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
    output,
    prefix,
    request,
    script,
  }: ExchangeArguments<Output>): Promise<ExchangeResults<Output>> {
    if (prefix === "" || PATH_SEPARATOR.test(prefix)) {
      throw new InvalidPrefixError(prefix);
    }

    const bodies = {
      after: request(branch.after),
      before: request(branch.before),
    };

    if (bodies.after === undefined && bodies.before === undefined) {
      return { after: undefined, before: undefined };
    }

    const folder = mkdtempSync(path.join(tmpdir(), prefix));
    const scrub = this.withoutFolder(folder);

    try {
      this.writeRequests({ bodies, folder, scrub });
      const results = await this.spawn({
        branch,
        command: (snapshot) => {
          const side = snapshot === branch.before ? "before" : "after";

          return bodies[side] === undefined
            ? undefined
            : this.commandFor({ folder, script, side });
        },
        // Where this process runs, so relative flags and variables still resolve.
        directory: process.cwd(),
      });
      this.settle(results, scrub);

      return this.readOutputs({ bodies, branch, folder, output, scrub });
    } finally {
      rmSync(folder, { force: true, recursive: true });
    }
  }

  /**
   * Waits for both commands to end, so the snapshots are then safe to remove.
   * @throws SidesFailedError when either does not exit 0.
   */
  async run(sides: RunArguments): Promise<SideResults> {
    return this.requireSuccess(await this.spawn(sides));
  }
}
