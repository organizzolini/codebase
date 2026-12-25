import path from "node:path";

import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import { WORKSPACE_PROJECT_ROOT } from "../../../options/options.constants";

import type { InferredProject } from "../../plugin.types";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";

/**
 * Names the report files each project's configuration declares, which are the outputs of a `write` target.
 */
@Injectable()
export class ReportOutputsService {
  // 🏗 Dependency Injection

  constructor(private readonly configurationService: ConfigurationService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Each covered project's report files, and every one the workspace's write covers. */
  public async collectReports(args: {
    configuration: ResolvedCallidescopeConfiguration | undefined;
    projectConfigurationPath: string;
    projects: readonly InferredProject[];
    workspaceRoot: string;
  }): Promise<{ byRoot: Map<string, string[]>; workspace: string[] }> {
    const covered = args.projects.filter((project) => project.isCovered);
    const byRoot = new Map(
      await Promise.all(
        covered.map(
          async ({ root }) =>
            [
              root,
              await this.readProjectReports({
                projectConfigurationPath: args.projectConfigurationPath,
                projectRoot: root,
                workspaceRoot: args.workspaceRoot,
              }),
            ] as const,
        ),
      ),
    );
    const own =
      args.configuration === undefined
        ? []
        : this.listReports({
            configuration: args.configuration,
            root: WORKSPACE_PROJECT_ROOT,
          });
    const workspace = [...new Set([...own, ...[...byRoot.values()].flat()])];

    return { byRoot, workspace: workspace.toSorted() };
  }

  /** The files a configuration writes, joined onto the folder they are relative to. */
  public listReports(args: {
    configuration: ResolvedCallidescopeConfiguration;
    root: string;
  }): string[] {
    const { json, markdown, mermaid } = args.configuration.write;

    return [json, markdown, mermaid].flatMap((destination) =>
      destination === undefined
        ? []
        : [path.posix.join(args.root, destination.path)],
    );
  }

  /** One project's report files; none when its configuration cannot load. */
  public async readProjectReports(args: {
    projectConfigurationPath: string;
    projectRoot: string;
    workspaceRoot: string;
  }): Promise<string[]> {
    try {
      const { configuration } =
        await this.configurationService.loadConfigurationFile({
          configurationPath: path.join(
            args.workspaceRoot,
            args.projectRoot,
            args.projectConfigurationPath,
          ),
        });

      return this.listReports({ configuration, root: args.projectRoot });
    } catch {
      // The run that writes reports says why it cannot load.
      return [];
    }
  }
}
