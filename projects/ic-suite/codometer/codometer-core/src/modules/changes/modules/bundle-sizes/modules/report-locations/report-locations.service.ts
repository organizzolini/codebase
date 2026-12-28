import { existsSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import { DestinationsService } from "../../../../../run/modules/destinations/destinations.service";

import { UNREADABLE_CONFIGURATION_REASON } from "./report-locations.constants";

import type { Project } from "../../../projects/projects.types";
import type {
  ListReportLocationsArguments,
  ReportLocations,
} from "./report-locations.types";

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

    try {
      const configuration = await this.configurations.loadConfiguration({
        configurationPath,
      });
      const { json } = this.destinations.resolveDestinations({
        configuration,
        options: {},
        workingDirectory,
      }).destinations;

      return {
        failures: [],
        locations: json
          ? [
              {
                file: path
                  .relative(args.root, json.path)
                  .split(path.sep)
                  .join("/"),
                project,
              },
            ]
          : [],
      };
    } catch {
      return {
        failures: [
          {
            project,
            reason: UNREADABLE_CONFIGURATION_REASON,
            subject: path.relative(args.root, configurationPath),
          },
        ],
        locations: [],
      };
    }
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
