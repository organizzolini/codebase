import { existsSync } from "node:fs";
import path from "node:path";

import { ConfigurationService, DEFAULT_INPUT_NAME } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import { DestinationsService } from "../../../../../run/modules/destinations/destinations.service";

import {
  MISSING_JSON_OUTPUT_REASON,
  UNREADABLE_CONFIGURATION_REASON,
} from "./report-locations.constants";

import type { Project } from "../../../projects/projects.types";
import type {
  ListReportLocationsArguments,
  ReportLocations,
} from "./report-locations.types";
import type { ResolvedCodometerConfiguration } from "@codometer/input";

/**
 * Finds where builds leave their reports, by the JSON output each project's configuration names.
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

  /** Where one project's report goes; the root may be measured by the top configuration alone. */
  private async locate(
    args: ListReportLocationsArguments,
    { name: project, root }: Project,
  ): Promise<ReportLocations> {
    const workingDirectory = path.join(args.root, root);
    const own = path.join(workingDirectory, args.configuration);
    const configurationPath =
      root === "." && !existsSync(own) ? args.configurationPath : own;

    if (!existsSync(configurationPath)) {
      return { failures: [], locations: [] };
    }

    const fail = (reason: string): ReportLocations => ({
      failures: [
        {
          project,
          reason,
          subject: path.relative(args.root, configurationPath),
        },
      ],
      locations: [],
    });

    try {
      const configuration = await this.configurations.loadConfiguration({
        configurationPath,
      });
      const { json } = this.destinations.resolveDestinations({
        configuration,
        options: {},
        workingDirectory,
      }).destinations;

      if (json === undefined) {
        return this.weighsOutput(configuration)
          ? fail(MISSING_JSON_OUTPUT_REASON)
          : { failures: [], locations: [] };
      }

      const file = path.relative(args.root, json.path);

      return {
        failures: [],
        locations: [{ file: file.split(path.sep).join("/"), project, root }],
      };
    } catch {
      return fail(UNREADABLE_CONFIGURATION_REASON);
    }
  }

  /** Whether a configuration sizes files beside its source, which a build leaves. */
  private weighsOutput({ inputs }: ResolvedCodometerConfiguration): boolean {
    return inputs.some(
      ({ analyses, name }) =>
        name !== DEFAULT_INPUT_NAME && analyses.includes("size"),
    );
  }

  // 🌎 Public Methods

  /** The report of every project and of the repository root, by project name. */
  async list(args: ListReportLocationsArguments): Promise<ReportLocations> {
    const { only, projects, rootName } = args;
    const byRoot = new Map(
      [{ name: rootName, root: "." }, ...projects].map((project) => [
        project.root,
        project,
      ]),
    );
    const located = await Promise.all(
      [...byRoot.values()]
        .filter(({ root }) => only === undefined || root === only)
        .toSorted((left, right) => left.name.localeCompare(right.name))
        .map(async (project) => this.locate(args, project)),
    );

    return {
      failures: located.flatMap(({ failures }) => failures),
      locations: located.flatMap(({ locations }) => locations),
    };
  }
}
