import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import { WORKSPACE_ROOT } from "../helm-releases/helm-releases.constants";
import { HelmReleasesService } from "../helm-releases/helm-releases.service";

import { LINT_ARGUMENTS } from "./helm-lint.constants";

/** Runs `helm lint --strict` over every discovered Helm release. */
@Injectable()
export class HelmLintService {
  // 🏗 Dependency Injection

  constructor(
    private readonly helmReleases: HelmReleasesService,
    private readonly execution: ExecutionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Lints each release, stopping at the first that fails, and returns its status. */
  public lint(root = WORKSPACE_ROOT): number {
    for (const release of this.helmReleases.discover(root)) {
      const { status } = this.execution.execute(
        [
          "helm",
          ...LINT_ARGUMENTS,
          ...this.helmReleases.chartArguments(root, release),
        ],
        { output: "inherit" },
      );

      if (status !== 0) {
        return status;
      }
    }

    return 0;
  }
}
