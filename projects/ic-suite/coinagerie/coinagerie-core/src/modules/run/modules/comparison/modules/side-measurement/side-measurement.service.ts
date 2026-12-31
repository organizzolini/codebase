import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { MeasurementService } from "../../../measurement/measurement.service";

import {
  sideArgumentsSchema,
  sideRequestSchema,
  writeOutcome,
} from "./side-measurement.constants";

import type { SideOutcome, SideRequest } from "./side-measurement.types";

/**
 * Measures one side of a branch, from a request file into an output file.
 */
@Injectable()
export class SideMeasurementService {
  // 🏗 Dependency Injection

  constructor(private readonly measurementService: MeasurementService) {}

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

  /** Measures what the first file asks for, and writes it into the second. */
  async measure(args: readonly string[]): Promise<void> {
    const { outputPath, request } = this.readRequest(args);
    let outcome: SideOutcome;

    try {
      outcome = {
        measurement: await this.measurementService.measure({
          directories: request.directories,
          projectConfigurationPath: request.projectConfigurationPath,
          shouldListOthers: request.shouldListOthers,
          workingDirectory: realpathSync(request.workspaceRoot),
        }),
      };
    } catch (error: unknown) {
      outcome = { failure: this.describeFailure(error, request) };
    }

    writeFileSync(outputPath, writeOutcome(outcome));
  }
}
