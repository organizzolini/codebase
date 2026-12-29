import { Injectable } from "@nestjs/common";

import { CALLIDESCOPE_NX_PLUGIN_NAME } from "../../../options/options.constants";

import type {
  CallidescopePluginOptions,
  PluginInput,
} from "../../../options/options.types";
import type {
  InferredProject,
  InferredTargets,
  ReportFiles,
} from "../../plugin.types";
import type { ConfigurationInputs } from "@codebase/processes";

/**
 * Builds the targets inferred onto a project: what each runs, hashes, and writes.
 */
@Injectable()
export class TargetsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What every cached target hashes, so an edited limit or dependency is never replayed. */
  private buildInputs(
    pluginOptions: CallidescopePluginOptions,
    configurations: ConfigurationInputs,
  ): PluginInput[] {
    // A dependency's sources join through `^`, because the trace follows the Nx
    // graph into them even though the verdict does not.
    return [
      pluginOptions.sourceInput,
      `^${pluginOptions.sourceInput}`,
      `{workspaceRoot}/${pluginOptions.configurationPath}`,
      ...configurations.inputs,
      ...pluginOptions.inputs,
    ];
  }

  // 🌎 Public Methods

  /** The targets a covered project, or the workspace's own, is measured and compared by. */
  public buildCallStackTargets(args: {
    configurations: ConfigurationInputs;
    pluginOptions: CallidescopePluginOptions;
    project: InferredProject;
    reports: ReportFiles;
  }): InferredTargets {
    const { configurations, pluginOptions, project, reports } = args;
    const configuration = pluginOptions.configurationPath;

    return {
      [pluginOptions.compareTargetName]: {
        cache: false,
        executor: `${CALLIDESCOPE_NX_PLUGIN_NAME}:compare`,
        // Never cached, so these only tell `nx affected` what it reads.
        inputs: ["default", "^default", ...configurations.inputs],
        options: {
          configuration,
          ...(project.isWorkspace ? {} : { projectDirectory: project.root }),
        },
      },
      [pluginOptions.measureTargetName]: {
        // The workspace's write reads every project, which no inputs follow.
        cache: !project.isWorkspace && configurations.isTracked,
        configurations: {
          check: {},
          write: {
            write: true,
            ...(project.isWorkspace ? { workspace: true } : reports),
          },
        },
        defaultConfiguration: "check",
        executor: `${CALLIDESCOPE_NX_PLUGIN_NAME}:measure`,
        inputs: [
          ...this.buildInputs(pluginOptions, configurations),
          // Per project rather than workspace-wide, so one project's edit to its
          // limits never invalidates another's verdict.
          `{projectRoot}/${pluginOptions.projectConfigurationPath}`,
          // What a write splices into.
          ...Object.values(reports).map(
            (report) => `{workspaceRoot}/${report}`,
          ),
        ],
        options: {
          configuration,
          ...(project.checksWorkspace
            ? { workspace: true }
            : project.isCovered
              ? {}
              : { covered: false }),
        },
        // Nx drops an output whose option is unset, as each is for a check,
        // which therefore restores no report over a newer one.
        ...(project.isWorkspace
          ? {}
          : {
              outputs: Object.keys(reports).map((name) => `{options.${name}}`),
            }),
      },
    };
  }

  /** The lookups every project with a program has, excluded from measuring or not. */
  public buildLookupTargets(
    pluginOptions: CallidescopePluginOptions,
    configurations: ConfigurationInputs,
  ): InferredTargets {
    const lookup = (executor: string): InferredTargets[string] => ({
      cache: configurations.isTracked,
      executor: `${CALLIDESCOPE_NX_PLUGIN_NAME}:${executor}`,
      inputs: this.buildInputs(pluginOptions, configurations),
      // Every executor requires the path, and nothing searches for it.
      options: { configuration: pluginOptions.configurationPath },
    });

    return {
      [pluginOptions.breadthTargetName]: lookup("breadth"),
      [pluginOptions.depthTargetName]: lookup("depth"),
    };
  }
}
