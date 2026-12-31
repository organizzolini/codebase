import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../../../execution/execution.service";

import type {
  Command,
  ExecutionResult,
} from "../../../execution/execution.types";
import type {
  NxBatchGroup,
  NxBatchParameters,
  NxBatchResults,
  NxBatchTask,
  NxExecutorContext,
  NxExecutorRun,
  NxOwnedFiles,
  NxTaskResult,
  NxTool,
} from "./nx-executor.types";

/**
 * Runs a command-line tool as an Nx executor: once for a project, or once for
 * every project Nx batches, each still passing or failing by itself.
 *
 * The tool it is given says how to start it and which projects its output charges.
 */
@Injectable()
export class NxExecutorService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Gives every task the same result. */
  private allTasks(
    tasks: readonly NxBatchTask[],
    result: NxTaskResult,
  ): NxBatchResults {
    return Object.fromEntries(tasks.map((task) => [task.id, result]));
  }

  /** The roots a run charges, as its tool reads them. */
  private chargedRoots<Options>(
    tool: NxTool<Options>,
    result: ExecutionResult,
    roots: readonly string[],
  ): ReadonlySet<string> | undefined {
    return tool.chargedRoots(result, roots);
  }

  /** The command of one run, as its tool builds it. */
  private commandOf<Options>(
    tool: NxTool<Options>,
    run: NxExecutorRun<Options>,
  ): Command {
    return tool.buildCommand(run);
  }

  /** Reruns a charged project alone for the tool's own report. It stays failed even if the rerun passes. */
  private async explain<Options>(
    group: NxBatchGroup<Options>,
    task: NxBatchTask,
  ): Promise<NxTaskResult> {
    const alone = await this.runAlone(group, task, "report");

    return {
      success: false,
      terminalOutput: alone.success
        ? `${task.id}: ${group.tool.name} failed this project in a batch that a run of its own did not reproduce.\n${alone.terminalOutput}`.trim()
        : alone.terminalOutput,
    };
  }

  /** Fixes a group in one run where the tool allows it, or each project alone when it does not or that fails. */
  private async fixGroup<Options>(
    group: NxBatchGroup<Options>,
  ): Promise<NxBatchResults> {
    if (group.tool.fixesTogether === true) {
      const roots = group.tasks.map((task) => task.root);
      const together = await this.run(
        this.commandOf(group.tool, { ...group, purpose: "fix", roots }),
        group.workspaceRoot,
      );

      if (together.status === 0) {
        return this.allTasks(group.tasks, {
          success: true,
          terminalOutput: "",
        });
      }
    }

    const results: NxBatchResults = {};

    for (const task of group.tasks) {
      results[task.id] = await this.runAlone(group, task, "fix");
    }

    return results;
  }

  /** Groups tasks by command, so options that amount to the same share a run. */
  private groupTasks<Options>(
    tool: NxTool<Options>,
    tasks: readonly (NxBatchTask & { readonly options: Options })[],
    workspaceRoot: string,
  ): NxBatchGroup<Options>[] {
    const groups = new Map<string, NxBatchGroup<Options>>();

    for (const { id, options, root } of tasks) {
      const fixes = this.wantsFix(tool, options);
      const key = JSON.stringify(
        this.commandOf(tool, {
          options,
          purpose: fixes ? "fix" : "judge",
          roots: [],
          workspaceRoot,
        }),
      );
      const group = groups.get(key) ?? {
        fixes,
        options,
        tasks: [],
        tool,
        workspaceRoot,
      };

      groups.set(key, { ...group, tasks: [...group.tasks, { id, root }] });
    }

    return [...groups.values()];
  }

  /** Judges a group from one run: charged projects fail, or all of them when a failing run charges none. */
  private async judgeGroup<Options>(
    group: NxBatchGroup<Options>,
  ): Promise<NxBatchResults> {
    const { tasks, tool } = group;
    const roots = tasks.map((task) => task.root);
    const result = await this.run(
      this.commandOf(tool, { ...group, purpose: "judge", roots }),
      group.workspaceRoot,
    );
    const passed: NxTaskResult = { success: true, terminalOutput: "" };

    if (result.status === 0 && tool.judgesCleanExit !== true) {
      return this.allTasks(tasks, passed);
    }

    const charged = this.chargedRoots(tool, result, roots);

    if (charged === undefined || (result.status !== 0 && charged.size === 0)) {
      return this.allTasks(tasks, {
        success: false,
        terminalOutput:
          `${tool.name} exited ${String(result.status)} without saying which project judged here failed.\n${result.stdout}${result.stderr}`.trim(),
      });
    }

    const results: NxBatchResults = {};

    for (const task of tasks) {
      results[task.id] = charged.has(task.root)
        ? await this.explain(group, task)
        : passed;
    }

    return results;
  }

  /** Prints each failed task's output, since Nx stores a batch task's output but never prints it. */
  private printFailures(results: NxBatchResults): void {
    for (const [id, result] of Object.entries(results)) {
      if (!result.success) {
        process.stdout.write(`\n> nx run ${id}\n\n${result.terminalOutput}\n`);
      }
    }
  }

  /** The roots whose directory holds a file, matched on whole path segments. */
  private rootsHolding(file: string, roots: readonly string[]): string[] {
    const clean = file.replace(/^\.\//u, "");

    return roots.filter((root) => clean.startsWith(`${root}/`));
  }

  /** Runs a tool from the workspace root. One that never started printed nothing, so its reason joins `stderr`. */
  private async run(
    command: Command,
    workspaceRoot: string,
  ): Promise<ExecutionResult> {
    const result = await this.execution.executeAsync(command, {
      cwd: workspaceRoot,
    });

    return { ...result, stderr: this.execution.stderrOf(result) };
  }

  /** Runs a group's tool over one task's project, keeping what it printed. */
  private async runAlone<Options>(
    group: NxBatchGroup<Options>,
    task: NxBatchTask,
    purpose: "fix" | "report",
  ): Promise<NxTaskResult> {
    const result = await this.run(
      this.commandOf(group.tool, { ...group, purpose, roots: [task.root] }),
      group.workspaceRoot,
    );

    return {
      success: result.status === 0,
      terminalOutput: `${result.stdout}${result.stderr}`.trim(),
    };
  }

  /** Whether these options ask a tool that can fix to do so. */
  private wantsFix<Options>(tool: NxTool<Options>, options: Options): boolean {
    return tool.fixes?.(options) === true;
  }

  // 🌎 Public Methods

  /** Every root whose directory holds a file, so a nested project's parent too. */
  public holdersOf(
    files: readonly string[],
    roots: readonly string[],
  ): ReadonlySet<string> {
    const holders = new Set<string>();

    for (const file of files) {
      for (const root of this.rootsHolding(file, roots)) {
        holders.add(root);
      }
    }

    return holders;
  }

  /** The roots holding a file that a finding names, as its pattern's first group. */
  public holdersOfFindings(
    { stderr, stdout }: Pick<ExecutionResult, "stderr" | "stdout">,
    finding: RegExp,
    roots: readonly string[],
  ): ReadonlySet<string> {
    const findings = `${stdout}${stderr}`.matchAll(finding);

    return this.holdersOf(
      Array.from(findings, ([, file = ""]) => file),
      roots,
    );
  }

  /** The deepest root holding each file, so a nested project's parent is not charged. */
  public ownersOf(
    files: readonly string[],
    roots: readonly string[],
  ): NxOwnedFiles {
    const owners = new Set<string>();
    let strays = 0;

    for (const file of files) {
      const [owner] = this.rootsHolding(file, roots).toSorted(
        (left, right) => right.length - left.length,
      );

      if (owner === undefined) {
        strays += 1;
      } else {
        owners.add(owner);
      }
    }

    return { owners, strays };
  }

  /** Parses a tool's JSON report, or returns `undefined` when it printed something else. */
  public parseReport(output: string): unknown {
    try {
      const report: unknown = JSON.parse(output);

      return report;
    } catch {
      return undefined;
    }
  }

  /** Runs the tasks Nx batched, with one run for each distinct command. */
  public async runBatch<Options>(
    tool: NxTool<Options>,
    ...[taskGraph, options, overrides, context]: NxBatchParameters<Options>
  ): Promise<NxBatchResults> {
    const results: NxBatchResults = {};
    const tasks: (NxBatchTask & { readonly options: Options })[] = [];

    for (const [id, task] of Object.entries(taskGraph.tasks)) {
      const root = context.projectGraph.nodes[task.target.project]?.data.root;

      if (root === undefined) {
        results[id] = {
          success: false,
          terminalOutput: `The project graph has no project named ${task.target.project}.`,
        };
      } else {
        tasks.push({ id, options: options[id] ?? overrides, root });
      }
    }

    for (const group of this.groupTasks(tool, tasks, context.root)) {
      Object.assign(
        results,
        group.fixes ? await this.fixGroup(group) : await this.judgeGroup(group),
      );
    }

    this.printFailures(results);

    return results;
  }

  /** Runs one project's task, when batching is off or a task stands alone. */
  public async runProject<Options>(
    tool: NxTool<Options>,
    options: Options,
    context: NxExecutorContext,
  ): Promise<{ success: boolean }> {
    if (context.projectName === undefined) {
      throw new Error(
        `The ${tool.name} executor must be run against a project.`,
      );
    }

    const root = context.projectGraph.nodes[context.projectName]?.data.root;

    if (root === undefined) {
      throw new Error(
        `The project graph has no project named ${context.projectName}.`,
      );
    }

    const result = await this.run(
      this.commandOf(tool, {
        options,
        purpose: this.wantsFix(tool, options) ? "fix" : "report",
        roots: [root],
        workspaceRoot: context.root,
      }),
      context.root,
    );

    process.stdout.write(`${result.stdout}${result.stderr}`);

    return { success: result.status === 0 };
  }
}
