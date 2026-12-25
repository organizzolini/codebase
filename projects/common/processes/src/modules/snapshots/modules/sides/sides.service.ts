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
  NOTHING_RAN,
  SideOutputError,
  SidesFailedError,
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
  ReadArguments,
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

  /** This process's flags, which may name its loader, less the unsafe ones. */
  private childFlags(): string[] {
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

    return kept;
  }

  /** How a side's script is started, its request file now written. */
  private commandFor({
    body,
    folder,
    script,
    side,
  }: CommandArguments): Command {
    const file = path.join(folder, `${side}.request.json`);
    writeFileSync(file, JSON.stringify(body));

    return [
      process.execPath,
      ...this.childFlags(),
      script,
      file,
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
    scrub,
    side,
  }: ReadArguments<Output>): Output {
    try {
      const file = path.join(folder, `${side}.output.json`);

      return schema.parse(JSON.parse(readFileSync(file, "utf8")));
    } catch (error: unknown) {
      throw new SideOutputError(side, scrub(String(error)));
    }
  }

  /** Runs both commands at once, and throws once both have ended if either failed. */
  private async spawn(
    sides: SpawnArguments,
    scrub: (text: string) => string = (text) => text,
  ): Promise<SideResults> {
    // Both prepared before either starts, so a throwing callback leaves no child.
    const startBefore = this.prepare(sides.branch.before, sides);
    const startAfter = this.prepare(sides.branch.after, sides);
    const [before, after] = await Promise.all([startBefore(), startAfter()]);
    const results: SideFailure[] = [
      ["before", before],
      ["after", after],
    ];
    const failures = results.filter(([, { status }]) => status !== 0);

    if (failures.length > 0) {
      throw new SidesFailedError(
        failures.map(([side, result]) => [
          side,
          {
            ...result,
            stderr: scrub(result.stderr),
            stdout: scrub(result.stdout),
          },
        ]),
      );
    }

    return { after, before };
  }

  // 🌎 Public Methods

  /**
   * Runs a script for each side at once, exchanging JSON files with it.
   * @throws SidesFailedError or SideOutputError.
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
    // The real path first, as a link's holds the other within it.
    const roots = [realpathSync(folder), folder];
    const scrub = (text: string): string =>
      roots.reduce(
        (scrubbed, root) => scrubbed.replaceAll(`${root}${path.sep}`, ""),
        text,
      );

    try {
      const results = await this.spawn(
        {
          branch,
          command: (snapshot) => {
            const side = snapshot === branch.before ? "before" : "after";
            const body = bodies[side];

            return body === undefined
              ? undefined
              : this.commandFor({ body, folder, script, side });
          },
          // Where this process runs, so relative flags and variables still resolve.
          directory: process.cwd(),
        },
        scrub,
      );

      for (const { stderr, stdout } of [results.before, results.after]) {
        process.stderr.write(`${stdout}${stderr}`);
      }

      const read = (side: "after" | "before"): Output | undefined =>
        bodies[side] === undefined
          ? undefined
          : this.readOutput({
              folder,
              schema:
                typeof output === "function" ? output(branch[side]) : output,
              scrub,
              side,
            });

      return { after: read("after"), before: read("before") };
    } finally {
      rmSync(folder, { force: true, recursive: true });
    }
  }

  /**
   * Waits for both commands to end, so the snapshots are then safe to remove.
   * @throws SidesFailedError when either does not exit 0.
   */
  async run(sides: RunArguments): Promise<SideResults> {
    return this.spawn(sides);
  }
}
