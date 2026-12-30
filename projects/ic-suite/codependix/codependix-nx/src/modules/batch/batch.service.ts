import { Injectable } from "@nestjs/common";

import { UNCACHEABLE_SELECTION_MESSAGE } from "../gate/gate.constants";
import { GateService } from "../gate/gate.service";

import type { GateVerdict } from "../gate/gate.types";
import type {
  GateRunGroup,
  PlannedBatch,
  PlannedRun,
  PlanRunsArguments,
  RunGateBatchTask,
  SettleRunArguments,
} from "./batch.types";
import type { MeasureRun } from "@codependix/core";
import type {
  BoundaryCheckOutcome,
  BoundaryFindings,
} from "@codependix/output";

/**
 * Judges many gate tasks from as few runs as possible.
 *
 * A run over forty projects took 22 seconds where one took 4, so the run is asked about a group's
 * projects at once. Each task then gets the verdict of its own project alone.
 */
@Injectable()
export class BatchService {
  // 🏗 Dependency Injection

  constructor(private readonly gateService: GateService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What a boundary pass found that is charged to one project. */
  private chargedTo(
    outcome: BoundaryFindings,
    project: string,
  ): BoundaryFindings {
    return {
      failures: outcome.failures.filter((failure) =>
        failure.projects.includes(project),
      ),
      violations: outcome.violations.filter((violation) =>
        violation.projects.includes(project),
      ),
    };
  }

  /** A failed verdict for every task, for a run that gave none. */
  private failAll(
    tasks: readonly RunGateBatchTask[],
    terminalOutput: string,
  ): Record<string, GateVerdict> {
    return Object.fromEntries(
      tasks.map(({ id }) => [id, { success: false, terminalOutput }]),
    );
  }

  /** One task's verdict from the findings charged to its own project. */
  private judgeOwn({
    outcome,
    project,
  }: {
    outcome: BoundaryCheckOutcome;
    project: string;
  }): GateVerdict {
    const own = this.chargedTo(outcome, project);

    return this.gateService.noteUnjudged({
      outcome,
      projects: [project],
      verdict: {
        success: own.failures.length + own.violations.length === 0,
        terminalOutput: this.gateService.describeFindings({
          judgedProjects: [project],
          outcome: own,
        }).terminalOutput,
      },
    });
  }

  /**
   * Groups a task with those sharing its run, plans it a run alone, or settles it outright.
   */
  private place(args: {
    groups: Map<string, GateRunGroup>;
    plan: { alone: PlannedRun[]; settled: Record<string, GateVerdict> };
    task: RunGateBatchTask;
    workspaceRoot: string;
  }): void {
    const { groups, plan, task } = args;

    try {
      const selection = this.gateService.resolveSelection({
        options: task.options,
        projectName: task.project,
      });
      const dependencies = task.options.dependencies !== false;
      const write = task.options.write === true;
      const isOwn = this.gateService.judgesOwnProject({
        projectName: task.project,
        selection,
      });

      // A `write` is judged by what it wrote, so it shares no run.
      if (!isOwn || write) {
        if (!isOwn && task.cached) {
          plan.settled[task.id] = {
            success: false,
            terminalOutput: UNCACHEABLE_SELECTION_MESSAGE,
          };
        } else {
          plan.alone.push({
            options: this.gateService.buildRunOptions({
              ...selection,
              configurationPath: task.configurationPath,
              dependencies,
              workspaceRoot: args.workspaceRoot,
              write,
            }),
            shared: false,
            tasks: [task],
          });
        }

        return;
      }

      const key = `${task.configurationPath}\u0000${String(dependencies)}`;
      const group = groups.get(key) ?? {
        configuration: task.configurationPath,
        dependencies,
        tasks: [],
      };

      group.tasks.push(task);
      groups.set(key, group);
    } catch (error) {
      plan.settled[task.id] = {
        success: false,
        terminalOutput: this.describeError(error),
      };
    }
  }

  /**
   * Settles a shared run's tasks, each by what is charged to it. A failed run charging
   * none of them fails them all.
   */
  private settleShared(args: {
    outcome: BoundaryCheckOutcome;
    run: MeasureRun;
    tasks: readonly RunGateBatchTask[];
  }): Record<string, GateVerdict> {
    const results = Object.fromEntries(
      args.tasks.map((task) => [
        task.id,
        this.judgeOwn({ outcome: args.outcome, project: task.project }),
      ]),
    );
    const verdict = this.gateService.describeFindings({
      judgedProjects: args.run.selectedProjects.map(({ name }) => name),
      outcome: args.outcome,
    });

    return !verdict.success &&
      Object.values(results).every(({ success }) => success)
      ? this.failAll(
          args.tasks,
          `The codependix run failed but charged no finding to a project judged here.\n${verdict.terminalOutput}`.trim(),
        )
      : results;
  }

  // 🌎 Public Methods

  /** The text a task fails with: the error's message, or whatever else was thrown, as text. */
  public describeError(thrown: unknown): string {
    return thrown instanceof Error ? thrown.message : String(thrown);
  }

  /**
   * Plans the fewest runs judging a batch: own-project tasks share one; others run alone.
   */
  public planRuns(args: PlanRunsArguments): PlannedBatch {
    const groups = new Map<string, GateRunGroup>();
    const plan = {
      alone: [] as PlannedRun[],
      settled: {} as Record<string, GateVerdict>,
    };

    for (const task of args.tasks) {
      this.place({
        groups,
        plan,
        task,
        workspaceRoot: args.workspaceRoot,
      });
    }

    return {
      runs: [
        ...[...groups.values()].map((group): PlannedRun => ({
          options: this.gateService.buildRunOptions({
            configurationPath: group.configuration,
            dependencies: group.dependencies,
            projects: group.tasks.map(({ project }) => project),
            tags: [],
            workspaceRoot: args.workspaceRoot,
            write: false,
          }),
          shared: true,
          tasks: group.tasks,
        })),
        ...plan.alone,
      ],
      settled: plan.settled,
    };
  }

  /**
   * Settles a run's tasks. A shared run fails a task only for a finding charged to its project.
   */
  public settleRun(args: SettleRunArguments): Record<string, GateVerdict> {
    const { planned, run } = args;

    if (!planned.shared) {
      const verdict = this.gateService.judgeRun(run, planned.options);

      return Object.fromEntries(planned.tasks.map(({ id }) => [id, verdict]));
    }

    const review = this.gateService.reviewRun(run);

    return "problem" in review
      ? this.failAll(planned.tasks, review.problem)
      : this.settleShared({
          outcome: review.outcome,
          run,
          tasks: planned.tasks,
        });
  }
}
