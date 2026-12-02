import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService } from "@codebase/processes";

import { stderrOf } from "../../integration.utilities";

import {
  INCLUDE_TEMPLATES_VALUE,
  REVISIONS_UNSET_MESSAGE,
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
} from "./run-affected.types";

/**
 * Runs one Nx target on the projects a CI change affects.
 *
 * `.nxignore` hides some conformetry templates from Nx, so a template edit
 * alone selects none of the projects generated from it. With
 * `INCLUDE_TEMPLATES`, a changed template adds a second run over the
 * conformetry config.
 */
@Injectable()
export class RunAffectedService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
        message: stderrOf(diff).trim(),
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
   * Runs each planned `nx affected` in turn, stopping at the first failure.
   * @returns The first failing run's exit code, or 0.
   */
  public execute(plan: RunAffectedPlan): number {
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

    return {
      kind: "run",
      runs: [
        this.runOf([`--base=${inputs.base}`, `--head=${inputs.head}`], inputs),
        ...(templateFiles.length > 0
          ? [this.runOf([`--files=${TEMPLATE_SELECTOR}`], inputs)]
          : []),
      ],
      target: inputs.target,
      templateFiles,
    };
  }
}
