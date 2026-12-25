import { Injectable } from "@nestjs/common";

import { CALLIDESCOPE_NX_PLUGIN_NAME } from "../../../options/options.constants";

import type {
  CallidescopePluginOptions,
  PluginInput,
} from "../../../options/options.types";
import type { InferredProject, InferredTargets } from "../../plugin.types";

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

  /**
   * Hashes files by asking git. A file input would also have `nx affected` select the task for any of them, which would run a `check` no change to its project calls for.
   */
  private buildContentInput(globs: readonly string[]): PluginInput {
    const quoted = globs.map((glob) => `"${glob}"`).join(" ");

    return {
      runtime: `git ls-files -s -- ${quoted} && git diff -- ${quoted} && git ls-files -o --exclude-standard -- ${quoted} | git hash-object --stdin-paths`,
    };
  }

  /** What every cached target hashes, so an edited limit or dependency is never replayed. */
  private buildInputs(pluginOptions: CallidescopePluginOptions): PluginInput[] {
    // A dependency's sources join through `^`, because the trace follows the Nx
    // graph into them even though the verdict does not.
    return [
      pluginOptions.sourceInput,
      `^${pluginOptions.sourceInput}`,
      `{workspaceRoot}/${pluginOptions.configurationPath}`,
      ...pluginOptions.inputs,
    ];
  }

  // 🌎 Public Methods

  /** The targets a covered project, or the workspace's own, is measured and compared by. */
  public buildCallStackTargets(args: {
    pluginOptions: CallidescopePluginOptions;
    project: InferredProject;
    reports: readonly string[];
    workspaceGlobs: readonly string[];
  }): InferredTargets {
    const { pluginOptions, project, reports } = args;
    const configuration = pluginOptions.configurationPath;
    // What `write` reads beyond the source inputs. Outputs are per target, so a
    // `check` replays them too, and must have hashed them.
    const read = [
      ...(project.isWorkspace ? args.workspaceGlobs : []),
      ...reports,
    ];

    return {
      [pluginOptions.compareTargetName]: {
        cache: false,
        executor: `${CALLIDESCOPE_NX_PLUGIN_NAME}:compare`,
        options: {
          configuration,
          ...(project.isWorkspace ? {} : { projectDirectory: project.root }),
        },
      },
      [pluginOptions.measureTargetName]: {
        cache: true,
        configurations: {
          check: {},
          write: {
            write: true,
            ...(project.isWorkspace ? { workspace: true } : {}),
          },
        },
        defaultConfiguration: "check",
        executor: `${CALLIDESCOPE_NX_PLUGIN_NAME}:measure`,
        inputs: [
          ...this.buildInputs(pluginOptions),
          // Per project rather than workspace-wide, so one project's edit to its
          // limits never invalidates another's verdict.
          `{projectRoot}/${pluginOptions.projectConfigurationPath}`,
          ...(read.length === 0 ? [] : [this.buildContentInput(read)]),
        ],
        options: {
          configuration,
          ...(project.isCovered ? {} : { covered: false }),
        },
        outputs: reports.map((report) => `{workspaceRoot}/${report}`),
      },
    };
  }

  /** The lookups every project with a program has, excluded from measuring or not. */
  public buildLookupTargets(
    pluginOptions: CallidescopePluginOptions,
  ): InferredTargets {
    const lookup = (executor: string): InferredTargets[string] => ({
      cache: true,
      executor: `${CALLIDESCOPE_NX_PLUGIN_NAME}:${executor}`,
      inputs: this.buildInputs(pluginOptions),
      // Every executor requires the path, and nothing searches for it.
      options: { configuration: pluginOptions.configurationPath },
    });

    return {
      [pluginOptions.breadthTargetName]: lookup("breadth"),
      [pluginOptions.depthTargetName]: lookup("depth"),
    };
  }
}
