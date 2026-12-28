import { existsSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";
import { logger } from "@nx/devkit";

import { TaskOutputsService } from "@codebase/processes";

import { UNREADABLE_FILES } from "./written-files.constants";

import type {
  ListWrittenFilesArguments,
  WrittenFile,
  WrittenFiles,
} from "./written-files.types";
import type { ResolvedCodometerOutput } from "@codometer/input";

/**
 * Reads from each project's configuration which files its build measurement writes, and whether Nx can cache them.
 */
@Injectable()
export class WrittenFilesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly taskOutputsService: TaskOutputsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The markdown files git or Nx ignores: every one, said why, when git cannot say. */
  private listIgnored(
    projects: readonly WrittenFiles[],
    workspaceRoot: string,
  ): ReadonlySet<string> {
    const { files, problem } = this.taskOutputsService.listIgnored(
      projects.flatMap(({ markdown }) => markdown?.output?.path ?? []),
      workspaceRoot,
    );

    if (problem !== undefined) {
      logger.warn(
        `🌡️ Cached no codometer build measure that writes markdown, as git could not say which files it ignores: ${problem}`,
      );
    }

    return files;
  }

  /** What one project's configuration writes; one that cannot be read is said and left uncached. */
  private async read(
    projectRoot: string,
    { projectConfigurationPath, workspaceRoot }: ListWrittenFilesArguments,
  ): Promise<WrittenFiles> {
    const directory = path.join(workspaceRoot, projectRoot);

    try {
      const { outputs } = await this.configurationService.loadConfiguration({
        configurationPath: path.join(directory, projectConfigurationPath),
        isFresh: true,
      });
      const find = (
        type: ResolvedCodometerOutput["type"],
      ): undefined | WrittenFile => {
        const configured = outputs.find((output) => output.type === type);

        return (
          configured && {
            // A `write` function alone says nothing of where it writes.
            output:
              configured.path === undefined
                ? undefined
                : this.taskOutputsService.toOutput({
                    file: path.resolve(directory, configured.path),
                    projectRoot,
                    workspaceRoot,
                  }),
          }
        );
      };
      const [json, markdown] = [find("json"), find("markdown")];

      return {
        isRestorable: [json, markdown].every(
          (file) => file === undefined || file.output !== undefined,
        ),
        json,
        markdown,
        projectRoot,
      };
    } catch (error) {
      logger.warn(
        `🌡️ Left the codometer build measure of ${projectRoot} uncached, as its configuration could not be read: ${String(error)}`,
      );

      return { ...UNREADABLE_FILES, projectRoot };
    }
  }

  // 🌎 Public Methods

  /**
   * What each configured project writes. Markdown git or Nx ignores is not restorable: nothing hashes the hand-written text around the block.
   */
  async list(args: ListWrittenFilesArguments): Promise<WrittenFiles[]> {
    const projects = await Promise.all(
      args.projectRoots
        .filter((projectRoot) =>
          existsSync(
            path.join(
              args.workspaceRoot,
              projectRoot,
              args.projectConfigurationPath,
            ),
          ),
        )
        .map(async (projectRoot) => this.read(projectRoot, args)),
    );
    const ignored = this.listIgnored(projects, args.workspaceRoot);

    return projects.map((files) => ({
      ...files,
      isRestorable:
        files.isRestorable && !ignored.has(files.markdown?.output?.path ?? ""),
    }));
  }
}
