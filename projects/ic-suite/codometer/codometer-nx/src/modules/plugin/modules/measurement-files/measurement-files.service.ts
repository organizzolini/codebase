import { existsSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";
import { logger } from "@nx/devkit";

import {
  ConfigurationSourcesService,
  TaskOutputsService,
} from "@codebase/processes";

import { WeighedFilesService } from "../../../weighed-files/weighed-files.service";

import { UNREADABLE_FILES } from "./measurement-files.constants";

import type {
  ListMeasurementFilesArguments,
  MeasurementFiles,
  ProjectPlace,
  WrittenFile,
} from "./measurement-files.types";
import type {
  ResolvedCodometerInput,
  ResolvedCodometerOutput,
} from "@codometer/input";

/**
 * Reads from each project's configuration which files its measurements read and write, and whether Nx can cache them.
 */
@Injectable()
export class MeasurementFilesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly configurationSourcesService: ConfigurationSourcesService,
    private readonly taskOutputsService: TaskOutputsService,
    private readonly weighedFilesService: WeighedFilesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The files git or Nx ignores among those Nx must hash: every one, said why, when git cannot say. */
  private listIgnored(
    projects: readonly MeasurementFiles[],
    workspaceRoot: string,
  ): ReadonlySet<string> {
    const { files, problem } = this.taskOutputsService.listIgnored(
      projects.flatMap(({ markdown, sources }) => [
        ...sources,
        ...(markdown?.output === undefined ? [] : [markdown.output.path]),
      ]),
      workspaceRoot,
    );

    if (problem !== undefined) {
      logger.warn(
        `🌡️ Cached no codometer measure, as git could not say which files it ignores: ${problem}`,
      );
    }

    return files;
  }

  /** What a configuration makes its measurements read. */
  private listRead(
    configurationPath: string,
    inputs: readonly ResolvedCodometerInput[],
    place: ProjectPlace,
  ): Pick<
    MeasurementFiles,
    "isRestorable" | "isTracked" | "sources" | "weighed"
  > {
    const files = this.configurationSourcesService.list(configurationPath);
    const sources = files.flatMap(
      (file) =>
        this.taskOutputsService.toOutput({ ...place, file })?.path ?? [],
    );
    const globs = this.weighedFilesService.listGlobs({ ...place, inputs });
    // Nx sees nothing outside the workspace.
    const weighed = globs.filter((glob) => !glob.startsWith("../"));

    return {
      isRestorable: weighed.length === globs.length,
      isTracked: sources.length === files.length,
      sources,
      weighed,
    };
  }

  /** The file a configuration has its build measurement write in one format. */
  private locate(
    type: ResolvedCodometerOutput["type"],
    outputs: readonly ResolvedCodometerOutput[],
    place: ProjectPlace,
  ): undefined | WrittenFile {
    const configured = outputs.find((output) => output.type === type);

    if (configured?.path === undefined) {
      // A `write` function alone says nothing of where it writes.
      return configured && { output: undefined };
    }

    const { projectRoot, workspaceRoot } = place;
    const file = path.resolve(workspaceRoot, projectRoot, configured.path);

    return { output: this.taskOutputsService.toOutput({ ...place, file }) };
  }

  /** What one project's configuration reads and writes; one that cannot be read is said and left uncached. */
  private async read(
    projectRoot: string,
    { projectConfigurationPath, workspaceRoot }: ListMeasurementFilesArguments,
  ): Promise<MeasurementFiles> {
    const place = { projectRoot, workspaceRoot };
    const configurationPath = path.join(
      workspaceRoot,
      projectRoot,
      projectConfigurationPath,
    );

    try {
      const { inputs, outputs } =
        await this.configurationService.loadConfiguration({
          configurationPath,
          isFresh: true,
        });
      const read = this.listRead(configurationPath, inputs, place);
      const json = this.locate("json", outputs, place);
      const markdown = this.locate("markdown", outputs, place);

      return {
        ...read,
        isRestorable:
          read.isRestorable &&
          [json, markdown].every(
            (file) => file === undefined || file.output !== undefined,
          ),
        json,
        markdown,
        projectRoot,
      };
    } catch (error) {
      logger.warn(
        `🌡️ Left the codometer measures of ${projectRoot} uncached, as its configuration could not be read: ${String(error)}`,
      );

      return { ...UNREADABLE_FILES, projectRoot };
    }
  }

  // 🌎 Public Methods

  /**
   * What each configured project reads and writes. Nx hashes no ignored file: neither a source, nor the hand-written text around a markdown block.
   */
  async list(args: ListMeasurementFilesArguments): Promise<MeasurementFiles[]> {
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
      isTracked:
        files.isTracked && !files.sources.some((source) => ignored.has(source)),
    }));
  }
}
