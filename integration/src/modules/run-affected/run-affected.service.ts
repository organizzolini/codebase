import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService } from "@codebase/processes";

import { ShareCacheHitsService } from "./modules/share-cache-hits/share-cache-hits.service";
import { TargetGroupsService } from "./modules/target-groups/target-groups.service";
import {
  EXCLUDE_FLAG,
  INCLUDE_TEMPLATES_VALUE,
  REVISIONS_UNSET_MESSAGE,
  SHARING_EVENT_NAME,
  TARGET_UNSET_MESSAGE,
  TEMPLATE_PATTERN,
  TEMPLATE_SELECTOR,
} from "./run-affected.constants";

import type { Environment } from "../../integration.types";
import type {
  RunAffectedFailure,
  RunAffectedInputs,
  RunAffectedOutcome,
  RunAffectedPlan,
  RunAffectedResult,
} from "./run-affected.types";

/**
 * Runs Nx targets on the projects a CI change affects, asking for a group's
 * checks in its place.
 *
 * With `INCLUDE_TEMPLATES`, a changed template, which `.nxignore` hides from
 * Nx, adds a run over the conformetry config. A merge group then shares the
 * cache entries the runs read.
 */
@Injectable()
export class RunAffectedService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly shareCacheHits: ShareCacheHitsService,
    private readonly targetGroups: TargetGroupsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds projects to the `--exclude` flag, since Nx reads only one. */
  private excluding(
    extra: readonly string[],
    projects: readonly string[],
  ): readonly string[] {
    if (projects.length === 0) {
      return extra;
    }

    const own = extra.filter((flag) => flag.startsWith(EXCLUDE_FLAG));
    const patterns = own.map((flag) => flag.slice(EXCLUDE_FLAG.length));

    return [
      ...extra.filter((flag) => !own.includes(flag)),
      `${EXCLUDE_FLAG}${[...patterns, ...projects].join(",")}`,
    ];
  }

  /** Lists the files changed between two revisions, or why that failed. */
  private listChangedFiles(
    base: string,
    head: string,
  ): RunAffectedFailure | string[] {
    const mergeBase = this.execution.execute(["git", "merge-base", base, head]);
    const from = mergeBase.status === 0 ? mergeBase.stdout.trim() : base;
    const diff = this.execution.execute([
      "git",
      "diff",
      "--name-only",
      "--no-renames",
      "--relative",
      from,
      head,
    ]);

    if (diff.status !== 0) {
      return {
        exitCode: diff.status,
        kind: "failure",
        message: this.execution.stderrOf(diff).trim(),
      };
    }

    return diff.stdout.split("\n").filter((line) => line !== "");
  }

  /** Reads the target, the revisions, and the extra flags, or what is unset. */
  private readInputs(): RunAffectedFailure | RunAffectedInputs {
    const target = this.configService.get("TARGET", { infer: true });
    const base = this.configService.get("NX_BASE", { infer: true });
    const head = this.configService.get("NX_HEAD", { infer: true });

    if (target === undefined || target === "") {
      return { exitCode: 1, kind: "failure", message: TARGET_UNSET_MESSAGE };
    }

    if (
      base === undefined ||
      base === "" ||
      head === undefined ||
      head === ""
    ) {
      return { exitCode: 1, kind: "failure", message: REVISIONS_UNSET_MESSAGE };
    }

    const extra = (this.configService.get("ARGUMENTS", { infer: true }) ?? "")
      .split(/\s+/)
      .filter((argument) => argument !== "");

    return { base, extra, head, kind: "inputs", target };
  }

  /** Runs each planned `nx affected` in turn, stopping at the first failure. */
  private runAll(plan: RunAffectedPlan): number {
    for (const run of plan.runs) {
      const { status } = this.execution.execute(["pnpm", ...run], {
        output: "inherit",
      });

      if (status !== 0) {
        return status;
      }
    }

    return 0;
  }

  /** Builds the `nx affected` arguments for one way of selecting projects. */
  private runOf(
    selection: readonly string[],
    inputs: RunAffectedInputs,
  ): readonly string[] {
    return [
      "exec",
      "nx",
      "affected",
      ...selection,
      `--target=${inputs.target}`,
      ...inputs.extra,
    ];
  }

  /** Whether this is a merge group with a shared cache to upload to. */
  private sharesCacheHits(): boolean {
    const event = this.configService.get("GITHUB_EVENT_NAME", { infer: true });
    const server = this.configService.get(
      "NX_SELF_HOSTED_REMOTE_CACHE_SERVER",
      {
        infer: true,
      },
    );

    return event === SHARING_EVENT_NAME && Boolean(server);
  }

  /** Picks out the changed templates, when the target asks for them. */
  private templatesChanged(
    inputs: RunAffectedInputs,
  ): RunAffectedFailure | string[] {
    const addTemplates =
      this.configService.get("INCLUDE_TEMPLATES", { infer: true }) ===
      INCLUDE_TEMPLATES_VALUE;

    if (!addTemplates) {
      return [];
    }

    const changed = this.listChangedFiles(inputs.base, inputs.head);

    return Array.isArray(changed)
      ? changed.filter((file) => TEMPLATE_PATTERN.test(file))
      : changed;
  }

  // 🌎 Public Methods

  /**
   * Makes the planned runs, then shares their cache hits in a merge group.
   * @returns The exit code, and what sharing reported.
   */
  public async execute(plan: RunAffectedPlan): Promise<RunAffectedResult> {
    const since = this.sharesCacheHits() ? Date.now() : undefined;
    const exitCode = this.runAll(plan);
    const report =
      since === undefined
        ? { lines: [], pending: false }
        : await this.shareCacheHits.share(since);

    return { ...report, exitCode };
  }

  /**
   * Works out the `nx affected` runs this environment asks for.
   *
   * @returns The runs to make, or the reason there are none.
   */
  public plan(): RunAffectedOutcome {
    const inputs = this.readInputs();

    if (inputs.kind === "failure") {
      return inputs;
    }

    const templateFiles = this.templatesChanged(inputs);

    if (!Array.isArray(templateFiles)) {
      return templateFiles;
    }

    const { exclude, targets } = this.targetGroups.expand(inputs.target);
    const checks = {
      ...inputs,
      extra: this.excluding(inputs.extra, exclude),
      target: targets.join(","),
    };

    return {
      kind: "run",
      runs: [
        this.runOf([`--base=${inputs.base}`, `--head=${inputs.head}`], checks),
        ...(templateFiles.length > 0
          ? [this.runOf([`--files=${TEMPLATE_SELECTOR}`], checks)]
          : []),
      ],
      target: inputs.target,
      templateFiles,
    };
  }
}
