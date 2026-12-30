import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import { ProjectMovesService } from "@codebase/processes";

import { CallidescopeService } from "../../../callidescope/callidescope.service";
import { TracedProjectsService } from "../../../workspace/modules/traced-projects/traced-projects.service";

import {
  NO_CALL_STACKS,
  sideArgumentsSchema,
  sideRequestSchema,
} from "./side-measurement.constants";

import type { MeasureArguments } from "../../../callidescope/callidescope.types";
import type { SideOutcome, SideRequest } from "./side-measurement.types";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";

/**
 * Measures one side of a branch, from a request file into an output file.
 */
@Injectable()
export class SideMeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callidescopeService: CallidescopeService,
    private readonly configurationService: ConfigurationService,
    private readonly projectMovesService: ProjectMovesService,
    private readonly tracedProjectsService: TracedProjectsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Why a side could not be read, its paths told from the side's root. */
  private describeFailure(error: unknown, request: SideRequest): string {
    const message = error instanceof Error ? error.message : String(error);

    return [request.workspaceRoot, request.configurationRoot].reduce(
      (text, root) => text.replaceAll(`${realpathSync(root)}${path.sep}`, ""),
      message,
    );
  }

  /**
   * Whether a side holds a project at a folder. A root that only holds other projects is
   * none, tsconfig or not.
   */
  private holdsProject(args: {
    configuration: ResolvedCallidescopeConfiguration;
    folder: string;
    request: SideRequest;
    workspaceRoot: string;
  }): boolean {
    const { configuration, folder, request, workspaceRoot } = args;
    const { projectTsconfigPath } = configuration;

    if (projectTsconfigPath === undefined) return true;

    return (
      existsSync(path.join(workspaceRoot, folder, projectTsconfigPath)) &&
      (folder !== "." ||
        this.tracedProjectsService.tracesRoot({
          configuration,
          configurationPath: request.configurationPath,
          projectConfigurationRoot: request.configurationRoot,
          workspaceRoot,
        }))
    );
  }

  /**
   * Where this side holds the projects asked for, by the folder each has after the branch, and those it lacks.
   */
  private locateProjects(
    request: SideRequest,
    directories: readonly string[],
    configuration: ResolvedCallidescopeConfiguration,
  ): { absent: string[]; present: string[] } {
    const moves = new Map(request.projectMoves);
    const isProject = (workspaceRoot: string, folder: string): boolean =>
      this.holdsProject({ configuration, folder, request, workspaceRoot });
    const absent: string[] = [];
    const present = new Set<string>();

    for (const directory of directories) {
      const named = path.posix.join(directory, ".").replace(/(?<=.)\/$/u, "");
      const folder = isProject(request.configurationRoot, named)
        ? named
        : (moves.get(named) ?? named);
      const own =
        request.side === "after"
          ? folder
          : this.projectMovesService.findFolderBefore(folder, moves);

      if (own !== undefined && isProject(request.workspaceRoot, own)) {
        present.add(own);
      } else {
        absent.push(folder);
      }
    }

    return { absent, present: [...present] };
  }

  /** The arguments of one measurement, and the directories that hold no project. */
  private async prepare(request: SideRequest): Promise<{
    absent: string[];
    isEmpty: boolean;
    measureArguments: MeasureArguments;
  }> {
    const loaded = await this.configurationService.loadConfigurationFile({
      configurationPath: request.configurationPath,
    });
    const configuration = {
      ...loaded.configuration,
      // The side's own ignore files would report an edited rule as a changed stack.
      excludeFrom: loaded.configuration.excludeFrom.map((ignoreFile) =>
        path.resolve(request.configurationRoot, ignoreFile),
      ),
    };
    const directories = this.configurationService.resolveDirectories({
      configured: configuration.directories,
      named: request.directories,
    });
    const { absent, present } = this.locateProjects(
      request,
      directories,
      configuration,
    );

    return {
      absent,
      // No directory at all means every project, so none left means nothing.
      isEmpty: directories.length > 0 && present.length === 0,
      measureArguments: {
        addressRenames: new Map(request.addressRenames),
        configuration,
        configurationPath: request.configurationPath,
        directories: present,
        projectConfigurationRoot: request.configurationRoot,
        workspaceRoot: realpathSync(request.workspaceRoot),
      },
    };
  }

  /** The request the first file holds, and the file the outcome goes into. */
  private readRequest(args: string[]): {
    outputPath: string;
    request: SideRequest;
  } {
    const [requestPath, outputPath] = sideArgumentsSchema.parse(args);
    const request = sideRequestSchema.parse(
      JSON.parse(readFileSync(requestPath, "utf8")),
    );

    return { outputPath, request };
  }

  // 🌎 Public Methods

  /** Measures what the first file asks for, and writes the outcome into the second. */
  public async measure(args: string[]): Promise<void> {
    const { outputPath, request } = this.readRequest(args);
    let outcome: SideOutcome;

    try {
      const { absent, isEmpty, measureArguments } = await this.prepare(request);
      outcome = { absent, callStacks: NO_CALL_STACKS, unresolved: [] };

      if (!isEmpty) {
        const { callStacks, unresolvedAddresses } =
          await this.callidescopeService.measure(measureArguments);
        outcome = {
          absent,
          callStacks,
          unresolved: unresolvedAddresses.map(
            ({ address, projectName, resolution }) => ({
              address,
              kind: resolution.kind,
              projectName,
            }),
          ),
        };
      }
    } catch (error: unknown) {
      outcome = { failure: this.describeFailure(error, request) };
    }

    writeFileSync(outputPath, JSON.stringify(outcome));
  }
}
