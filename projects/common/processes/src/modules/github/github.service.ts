import { Injectable } from "@nestjs/common";

import { ExecutionService } from "../execution/execution.service";

import type { ExecutionResult } from "../execution/execution.types";

/** Runs the GitHub CLI commands several projects share. */
@Injectable()
export class GithubService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Downloads the named artifact of a workflow run into `directory`. */
  public downloadRunArtifact(
    runId: string,
    name: string,
    directory: string,
  ): ExecutionResult {
    return this.execution.execute([
      "gh",
      "run",
      "download",
      runId,
      `--name=${name}`,
      `--dir=${directory}`,
    ]);
  }
}
