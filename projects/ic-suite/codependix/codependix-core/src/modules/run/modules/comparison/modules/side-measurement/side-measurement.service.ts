import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { SideGraphsService } from "./modules/side-graphs/side-graphs.service";
import {
  sideArgumentsSchema,
  sideRequestSchema,
} from "./side-measurement.constants";

import type { SideOutcome, SideRequest } from "./side-measurement.types";

/**
 * Measures one side of a branch, from a request file into an output file.
 */
@Injectable()
export class SideMeasurementService {
  // 🏗 Dependency Injection

  constructor(private readonly sideGraphsService: SideGraphsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Why a side could not be read, its paths told from the side's root. */
  private describeFailure(error: unknown, request: SideRequest): string {
    const message = error instanceof Error ? error.message : String(error);

    return message.replaceAll(
      `${realpathSync(request.workspaceRoot)}${path.sep}`,
      "",
    );
  }

  /** The request the first file holds, and the file the outcome goes into. */
  private readRequest(args: readonly string[]): {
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

  /** Does what the first file asks, and writes the outcome into the second. */
  public async measure(args: readonly string[]): Promise<void> {
    const { outputPath, request } = this.readRequest(args);
    let outcome: SideOutcome;

    try {
      const workingDirectory = realpathSync(request.workspaceRoot);
      const { selection } = request;
      outcome =
        selection === undefined
          ? {
              measurement: await this.sideGraphsService.measure({
                ...request,
                workingDirectory,
              }),
            }
          : {
              matches: await this.sideGraphsService.matchSelection({
                configurationPath: request.configurationPath,
                selection,
                workingDirectory,
              }),
            };
    } catch (error: unknown) {
      outcome = { failure: this.describeFailure(error, request) };
    }

    writeFileSync(outputPath, JSON.stringify(outcome));
  }
}
