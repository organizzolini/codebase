import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import { CallidescopeService } from "../../../callidescope/callidescope.service";

import {
  NO_CALL_STACKS,
  sideArgumentsSchema,
  sideRequestSchema,
} from "./side-measurement.constants";

import type { MeasureArguments } from "../../../callidescope/callidescope.types";
import type { SideOutcome, SideRequest } from "./side-measurement.types";

/**
 * Measures one side of a branch, from a request file into an output file.
 */
@Injectable()
export class SideMeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callidescopeService: CallidescopeService,
    private readonly configurationService: ConfigurationService,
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

  /** The arguments of one measurement, and the directories that hold no project. */
  private async prepare(request: SideRequest): Promise<{
    absent: string[];
    measureArguments: MeasureArguments;
  }> {
    const { configuration } =
      await this.configurationService.loadConfigurationFile({
        configurationPath: request.configurationPath,
      });
    const workspaceRoot = realpathSync(request.workspaceRoot);
    const { projectTsconfigPath } = configuration;
    const absent = request.directories.filter(
      (directory) =>
        projectTsconfigPath !== undefined &&
        !existsSync(path.join(workspaceRoot, directory, projectTsconfigPath)),
    );

    return {
      absent,
      measureArguments: {
        addressRenames: new Map(request.addressRenames),
        configuration: {
          ...configuration,
          // The side's own ignore files would report an edited rule as a changed stack.
          excludeFrom: configuration.excludeFrom.map((ignoreFile) =>
            path.resolve(request.configurationRoot, ignoreFile),
          ),
        },
        configurationPath: request.configurationPath,
        directories: request.directories.filter(
          (directory) => !absent.includes(directory),
        ),
        projectConfigurationRoot: request.configurationRoot,
        workspaceRoot,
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
      const { absent, measureArguments } = await this.prepare(request);
      outcome = { absent, callStacks: NO_CALL_STACKS, unresolved: [] };

      // No directory asked for means every project, so none left means nothing.
      if (
        request.directories.length === 0 ||
        measureArguments.directories.length > 0
      ) {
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
