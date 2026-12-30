import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";

import { affectedGraphSchema, nxManifestSchema } from "./nx.constants";

import type {
  Command,
  ExecutionOptions,
  ExecutionResult,
} from "../execution/execution.types";
import type { AffectedArguments, AffectedProject } from "./nx.types";

/** Runs the Nx commands several projects share, failing as `set -e` would. */
@Injectable()
export class NxService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The command running the Nx installed in a workspace with `node`, so that
   * no package manager is assumed.
   */
  private commandOf(
    args: readonly string[],
    directory: string = process.cwd(),
  ): Command {
    const manifest = createRequire(
      path.join(directory, "package.json"),
    ).resolve("nx/package.json");
    const { bin } = nxManifestSchema.parse(
      JSON.parse(readFileSync(manifest, "utf8")),
    );

    return [
      process.execPath,
      path.join(path.dirname(manifest), bin.nx),
      ...args,
    ];
  }

  // 🌎 Public Methods

  /** Writes the project graph to `file`. */
  public graph(file: string): void {
    this.execution.requireSuccess(
      this.execution.execute(this.commandOf(["graph", `--file=${file}`])),
      "nx graph",
    );
  }

  /** Names, sorted, the projects `nx affected` would run `target` for. */
  public listAffected({
    base,
    head,
    target,
  }: AffectedArguments): AffectedProject[] {
    const folder = mkdtempSync(path.join(tmpdir(), "nx-affected-"));
    // Nx picks the file's format from its extension.
    const file = path.join(folder, "tasks.json");

    try {
      this.execution.requireSuccess(
        this.run(
          [
            "affected",
            "-t",
            target,
            `--base=${base}`,
            ...(head === undefined ? [] : [`--head=${head}`]),
            `--graph=${file}`,
          ],
          // Without `--head`, Nx takes `NX_HEAD`, which CI sets, over uncommitted work.
          head === undefined ? { env: { NX_HEAD: "" } } : undefined,
        ),
        "nx affected",
      );

      const graph = affectedGraphSchema.parse(
        JSON.parse(readFileSync(file, "utf8")),
      );
      // The graph also holds what `dependsOn` reaches, and a project's configurations.
      const directories = new Map(
        Object.values(graph.tasks.tasks)
          .filter((task) => task.target.target === target)
          .map((task) => [task.target.project, task.projectRoot]),
      );

      return [...directories]
        .map(([name, directory]) => ({ directory, name }))
        .toSorted((first, second) => first.name.localeCompare(second.name));
    } finally {
      rmSync(folder, { force: true, recursive: true });
    }
  }

  /** Runs the workspace's installed `nx`, with the arguments after `nx`. */
  public run(
    args: readonly string[],
    options?: ExecutionOptions,
  ): ExecutionResult {
    return this.execution.execute(this.commandOf(args, options?.cwd), options);
  }

  /** Names the projects matching a comma-separated pattern list. */
  public showProjects(patterns: string): string[] {
    const shown = this.execution.requireSuccess(
      this.execution.execute(
        this.commandOf(["show", "projects", "--projects", patterns, "--json"]),
      ),
      "nx show projects",
    );

    return JSON.parse(shown) as string[];
  }
}
