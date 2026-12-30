import { readFileSync, writeFileSync } from "node:fs";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import { MeasureService } from "../../../measure/measure.service";
import { SourceScopeService } from "../../../measure/modules/source-scope/source-scope.service";
import { DestinationsService } from "../../../run/modules/destinations/destinations.service";
import { ReportService } from "../../../run/modules/report/report.service";

import {
  sideArgumentsSchema,
  sideRequestSchema,
} from "./side-measurement.constants";

import type { MeasureArguments } from "../../../measure/measure.types";
import type { SideOutcome, SideProject } from "./side-measurement.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Measures one side's projects, from a request file into an output file.
 */
@Injectable()
/* v8 ignore stop */
export class SideMeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurations: ConfigurationService,
    private readonly destinations: DestinationsService,
    private readonly measurement: MeasureService,
    private readonly reports: ReportService,
    private readonly sourceScope: SourceScopeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How to measure a project as `codometer measure` would, leaving out what it writes itself. */
  private async readArguments({
    commandDirectory,
    configurationPath,
    excludeFrom,
    workingDirectory,
  }: SideProject): Promise<MeasureArguments> {
    const loaded = await this.configurations.loadConfiguration({
      configurationPath,
    });
    const configuration = { ...this.sourceScope.narrow(loaded), excludeFrom };
    const { destinations } = this.destinations.resolveDestinations({
      configuration,
      options: {},
      workingDirectory,
    });

    return {
      commandDirectory,
      configuration,
      outputPaths: this.destinations.listOutputPaths({
        destinations,
        workingDirectory,
      }),
      workingDirectory,
    };
  }

  // 🌎 Public Methods

  /** Measures each project the first file names, and writes the outcomes into the second. */
  async measure(args: string[]): Promise<void> {
    const [requestPath, outputPath] = sideArgumentsSchema.parse(args);
    const { projects } = sideRequestSchema.parse(
      JSON.parse(readFileSync(requestPath, "utf8")),
    );
    const outcomes: SideOutcome[] = [];

    for (const project of projects) {
      // Measured here, not in a helper, to stay within the call depth limit.
      try {
        const options = await this.readArguments(project);

        outcomes.push({
          report: this.reports.build(this.measurement.measure(options)),
        });
      } catch (error: unknown) {
        outcomes.push({
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }

    writeFileSync(outputPath, JSON.stringify({ outcomes }));
  }
}
