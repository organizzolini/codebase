import { existsSync } from "node:fs";

import { Injectable } from "@nestjs/common";

import { ConfigurationSourcesService } from "../configuration-sources/configuration-sources.service";
import { TaskOutputsService } from "../task-outputs/task-outputs.service";

import type {
  ListConfigurationInputsArguments,
  ListedConfigurationInputs,
} from "./configuration-inputs.types";

/**
 * Words the configurations a cached task reads as Nx inputs, and says which tasks Nx cannot cache, seeing no change to one.
 */
@Injectable()
export class ConfigurationInputsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationSourcesService: ConfigurationSourcesService,
    private readonly taskOutputsService: TaskOutputsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Each project's configurations and every file they import, however far. */
  public list<Project>({
    configurations,
    workspaceRoot,
  }: ListConfigurationInputsArguments<Project>): ListedConfigurationInputs<Project> {
    const projects = [...configurations].map(([project, files]) => ({
      project,
      sources: files
        .filter((file) => existsSync(file))
        .flatMap((file) => this.configurationSourcesService.list(file))
        .map((file) =>
          this.taskOutputsService.toOutput({
            file,
            projectRoot: ".",
            workspaceRoot,
          }),
        ),
    }));
    const { files: ignored, problem } = this.taskOutputsService.listIgnored(
      projects.flatMap(({ sources }) =>
        sources.flatMap((source) => source?.path ?? []),
      ),
      workspaceRoot,
    );

    return {
      problem,
      projects: new Map(
        projects.map(({ project, sources }) => [
          project,
          {
            inputs: [
              ...new Set(
                sources.flatMap((source) =>
                  source === undefined ? [] : `{workspaceRoot}/${source.path}`,
                ),
              ),
            ],
            isTracked: this.taskOutputsService.canRestore(sources, ignored),
          },
        ]),
      ),
    };
  }
}
