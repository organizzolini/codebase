import { existsSync } from "node:fs";
import path from "node:path";

import { ConfigurationService, DEFAULT_INPUT_NAME } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import { DestinationsService } from "../../../../../run/modules/destinations/destinations.service";

import {
  MISSING_JSON_OUTPUT_REASON,
  UNREADABLE_CONFIGURATION_REASON,
} from "./report-locations.constants";

import type {
  LocateReportArguments,
  ReportLocation,
} from "./report-locations.types";
import type { ResolvedCodometerConfiguration } from "@codometer/input";

/**
 * Finds where a build leaves its report.
 */
@Injectable()
export class ReportLocationsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurations: ConfigurationService,
    private readonly destinations: DestinationsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a configuration sizes files beside its source, which a build leaves. */
  private weighsOutput({ inputs }: ResolvedCodometerConfiguration): boolean {
    return inputs.some(
      ({ analyses, name }) =>
        name !== DEFAULT_INPUT_NAME && analyses.includes("size"),
    );
  }

  // 🌎 Public Methods

  /** What configures one project; the root may be measured by the top configuration alone. */
  findConfiguration({ root, side }: LocateReportArguments): string | undefined {
    const own = path.join(side.directory, root, side.configuration);
    const configurationPath =
      root === "." && !existsSync(own) ? side.configurationPath : own;

    return existsSync(configurationPath) ? configurationPath : undefined;
  }

  /** Where one project's report goes, by the JSON output its configuration names. */
  async locate(args: LocateReportArguments): Promise<ReportLocation> {
    const { directory } = args.side;
    const configurationPath = this.findConfiguration(args);

    if (configurationPath === undefined) {
      return {
        configurationPath,
        file: undefined,
        problem: args.side.problem,
      };
    }

    const relative = (file: string): string =>
      path.relative(directory, file).split(path.sep).join("/");
    const fail = (reason: string): ReportLocation => ({
      configurationPath,
      file: undefined,
      problem: { reason, subject: relative(configurationPath) },
    });

    try {
      const configuration = await this.configurations.loadConfiguration({
        configurationPath,
      });
      const { json } = this.destinations.resolveDestinations({
        configuration,
        options: {},
        workingDirectory: path.join(directory, args.root),
      }).destinations;

      if (json === undefined && this.weighsOutput(configuration)) {
        return fail(MISSING_JSON_OUTPUT_REASON);
      }

      return {
        configurationPath,
        file: json && relative(json.path),
        problem: undefined,
      };
    } catch {
      const { configurationPath: top, problem } = args.side;

      // The side already says why its top configuration tells nothing.
      return problem !== undefined && configurationPath === top
        ? { configurationPath, file: undefined, problem }
        : fail(UNREADABLE_CONFIGURATION_REASON);
    }
  }
}
