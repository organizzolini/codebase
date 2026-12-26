import { CallidescopeService, RunService } from "@callidescope/core";
import { DEFAULT_OUTPUT_FORMAT } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { VerdictService } from "../verdict/verdict.service";

import type { RunTraceResult } from "../../plugin.types";
import type { PublishArguments } from "./publish.types";
import type { CallidescopeMeasurement, PreparedRun } from "@callidescope/core";

/**
 * Traces and writes report files: every one the configurations declare, or the judged projects' own alone.
 */
@Injectable()
export class PublishService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callidescopeService: CallidescopeService,
    private readonly runService: RunService,
    private readonly verdictService: VerdictService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(PublishService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Fails the judged projects on their limits, under what was found. */
  private judgeProjects(args: {
    judgedProjectNames: readonly string[];
    outcome: CallidescopeMeasurement;
    report: string;
  }): RunTraceResult {
    const { outcome, report } = args;
    const verdict = this.verdictService.judge({
      judgedProjectNames: args.judgedProjectNames,
      projectLimits: outcome.projectLimits,
      result: outcome.result,
    });
    const explanation = this.verdictService.explain(verdict);

    return {
      ok: verdict.ok,
      report: explanation === undefined ? report : `${report}\n${explanation}`,
    };
  }

  /** Drops every destination but the judged projects' own, the workspace's too. */
  private narrow(args: {
    judgedProjectNames: readonly string[];
    outcome: CallidescopeMeasurement;
    prepared: PreparedRun;
  }): { outcome: CallidescopeMeasurement; prepared: PreparedRun } {
    return {
      outcome: {
        ...args.outcome,
        writeByProject: new Map(
          [...args.outcome.writeByProject].filter(([project]) =>
            args.judgedProjectNames.includes(project),
          ),
        ),
      },
      prepared: {
        ...args.prepared,
        configuration: {
          ...args.prepared.configuration,
          write: { json: undefined, markdown: undefined, mermaid: undefined },
        },
      },
    };
  }

  // 🌎 Public Methods

  /**
   * Writes the reports and returns what was found. The judged projects fail on their limits; the whole workspace judges nothing.
   */
  public async publish(args: PublishArguments): Promise<RunTraceResult> {
    const { configurationPath, scope, workspaceRoot } = args;
    const resolved = await this.runService.prepare({
      options: {
        config: configurationPath,
        // A format given is one never asked for at a terminal.
        format: DEFAULT_OUTPUT_FORMAT,
        write: true,
        ...(scope === undefined ? {} : { directories: [...scope.directories] }),
      },
      workingDirectory: workspaceRoot,
    });

    if (resolved.failed) {
      return { ok: false, report: resolved.rejection.reasons.join(" ") };
    }

    this.logger.info("🔬 Tracing a workspace", undefined, { workspaceRoot });

    const { prepared } = resolved;
    const outcome = await this.callidescopeService.measure(prepared.trace);
    const rendered = this.runService.render({ outcome, prepared });

    if (rendered.failed) {
      return { ok: false, report: rendered.rejection.reasons.join(" ") };
    }

    if (scope === undefined) {
      this.runService.sync({ outcome, prepared });

      return { ok: true, report: rendered.report };
    }

    const { judgedProjectNames } = scope;
    this.runService.sync(
      this.narrow({ judgedProjectNames, outcome, prepared }),
    );

    return this.judgeProjects({
      judgedProjectNames,
      outcome,
      report: rendered.report,
    });
  }
}
