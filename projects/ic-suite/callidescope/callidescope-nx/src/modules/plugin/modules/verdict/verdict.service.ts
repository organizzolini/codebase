import { ProjectReportsService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";

import { EMPTY_TRACE_REPORT } from "../../plugin.constants";

import type { RunVerdict } from "../../plugin.types";
import type { ProjectLimitsLookup } from "@callidescope/input";
import type { CallGraphResult } from "@callidescope/interface";

/**
 * Decides whether a traced result passes, for every target that reads one.
 *
 * One trace serves a batch: this judges each project from the same result. A verdict takes the result and the projects to judge, not a trace to run.
 */
@Injectable()
export class VerdictService {
  // 🏗 Dependency Injection

  constructor(private readonly projectReportsService: ProjectReportsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Judged project's files were never read. A check fails; a write passes. */
  private reportUnreadProjects(projectNames: readonly string[]): string {
    return [
      "## Read nothing of its own (0 files)",
      "",
      `This run judged ${projectNames.length === 1 ? "a project" : "projects"} whose own code it never read:`,
      "",
      ...projectNames.map((projectName) => `- \`${projectName}\``),
      "",
      "A `check` fails on this and a `write` does not: a check that never looked",
      "cannot tell a clean project from an unread one, where a write decides",
      "nothing and is a report for a reader to open. The run itself was not",
      "empty — the dependencies it traced were read — so only the judged",
      "project's own sources went missing.",
      "",
      "Check `exclude` and `excludeFrom` in the workspace callidescope",
      "configuration and `exclude` in the project's own configuration for a",
      "pattern matching everything that project holds, and check that the",
      "project still holds sources its tsconfig includes.",
    ].join("\n");
  }

  // 🌎 Public Methods

  /**
   * The block a verdict owes the reader when its findings cannot explain it. Unread projects come
   * first, since they name what went missing.
   */
  public explain(verdict: RunVerdict): string | undefined {
    if (verdict.unreadProjectNames.length > 0) {
      return this.reportUnreadProjects(verdict.unreadProjectNames);
    }

    return verdict.reason;
  }

  /**
   * Decides whether a traced result passes, judging only in-scope projects. Unread judged projects
   * are named back to the caller.
   */
  public judge(args: {
    judgedProjectNames: readonly string[];
    projectLimits: ProjectLimitsLookup;
    result: CallGraphResult;
  }): RunVerdict {
    const findings = this.projectReportsService.findOwnedFindings({
      limits: args.projectLimits,
      projectNames: args.judgedProjectNames,
      reactResults: args.result.reactResults,
      reports: args.result.projects,
    });
    const unreadProjectNames = this.projectReportsService.findUnreadProjects({
      projectNames: args.judgedProjectNames,
      reports: args.result.projects,
    });

    if (args.result.summary.callableCount === 0) {
      return {
        findings,
        ok: false,
        reason: EMPTY_TRACE_REPORT,
        unreadProjectNames,
      };
    }

    return {
      findings,
      ok:
        findings.deepStacks.length === 0 &&
        findings.wideCallables.length === 0 &&
        !(findings.reactResults ?? []).some(
          (finding) => finding.isUnresolved !== true,
        ),
      reason: undefined,
      unreadProjectNames,
    };
  }
}
