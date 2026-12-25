import path from "node:path";

import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import type { InferredProject, ReportFiles } from "../../plugin.types";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";

/**
 * Names the report files each project's configuration declares, which a `write` publishes.
 */
@Injectable()
export class ReportOutputsService {
  // 🏗 Dependency Injection

  constructor(private readonly configurationService: ConfigurationService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Each cached project's report files; the workspace's own is never cached. */
  public async collectReports(args: {
    projectConfigurationPath: string;
    projects: readonly InferredProject[];
    workspaceRoot: string;
  }): Promise<Map<string, ReportFiles>> {
    const cached = args.projects.filter(
      (project) => project.isCovered && !project.isWorkspace,
    );

    return new Map(
      await Promise.all(
        cached.map(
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
  }

  /** The files a configuration writes, joined onto the folder they are relative to. */
  public listReports(args: {
    configuration: ResolvedCallidescopeConfiguration;
    root: string;
  }): ReportFiles {
    // A project may declare no JSON report.
    const { markdown, mermaid } = args.configuration.write;
    const toPath = (file: string): string => path.posix.join(args.root, file);

    return {
      ...(markdown === undefined
        ? {}
        : { markdownReport: toPath(markdown.path) }),
      ...(mermaid === undefined ? {} : { mermaidReport: toPath(mermaid.path) }),
    };
  }

  /** One project's report files; none when its configuration cannot load. */
  public async readProjectReports(args: {
    projectConfigurationPath: string;
    projectRoot: string;
    workspaceRoot: string;
  }): Promise<ReportFiles> {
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
      return {};
    }
  }
}
