import { Injectable } from "@nestjs/common";

import { CODOMETER_NX_PLUGIN_NAME } from "../../../options/options.constants";
import { MEASURE_INPUT, PRODUCTION_INPUT } from "../../plugin.constants";
import { HashedFilesService } from "../hashed-files/hashed-files.service";
import { WrittenFilesService } from "../written-files/written-files.service";

import type {
  CodometerPluginOptions,
  PluginInput,
} from "../../../options/options.types";
import type { InferredTarget, InferredTargets } from "../../plugin.types";
import type { WrittenFiles } from "../written-files/written-files.types";
import type { BuildTargetsArguments } from "./targets.types";

/**
 * Builds the targets inferred onto a project: what each runs, hashes, and writes.
 */
@Injectable()
export class TargetsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly hashedFilesService: HashedFilesService,
    private readonly writtenFilesService: WrittenFilesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The build gate: `--check weigh` waits for the build, since sizes are read from its output. Its `write` updates the markdown too.
   */
  private buildMeasureBuildTarget(
    files: WrittenFiles,
    args: BuildTargetsArguments,
  ): InferredTarget {
    const { buildTargetName, projectConfigurationPath } = args.pluginOptions;
    const { isRestorable, json, markdown } = files;
    const isWritten = json !== undefined || markdown !== undefined;

    return {
      cache: isRestorable,
      configurations: {
        check: { check: "weigh" },
        ...(isWritten && {
          write: markdown === undefined ? {} : { outputMarkdown: true },
        }),
      },
      defaultConfiguration: "check",
      dependsOn: [buildTargetName],
      executor: `${CODOMETER_NX_PLUGIN_NAME}:measure`,
      inputs: this.listBuildInputs(files, args),
      options: {
        config: projectConfigurationPath,
        ...(json !== undefined && { outputJson: true }),
      },
      outputs: [json, markdown].flatMap((file) => file?.output?.output ?? []),
    };
  }

  /**
   * The source gate: `--check limits` measures the source alone, needing no build.
   */
  private buildMeasureTarget({
    inputs,
    projectConfigurationPath,
  }: CodometerPluginOptions): InferredTarget {
    return {
      cache: true,
      configurations: { check: {} },
      defaultConfiguration: "check",
      executor: `${CODOMETER_NX_PLUGIN_NAME}:measure`,
      inputs: [MEASURE_INPUT, ...inputs],
      options: { check: "limits", config: projectConfigurationPath },
      outputs: [],
    };
  }

  /**
   * What the build measure hashes: never the report it writes whole, always the markdown it edits.
   */
  private listBuildInputs(
    { json, markdown, projectRoot }: WrittenFiles,
    args: BuildTargetsArguments,
  ): PluginInput[] {
    const sourceInput = this.selectSourceInput(args);
    const report = json?.output?.output;
    const inputs = [
      sourceInput,
      `^${sourceInput}`,
      ...(report?.startsWith("{projectRoot}/") ? [`!${report}`] : []),
      ...args.pluginOptions.inputs,
    ];
    const file = markdown?.output?.path;

    return file === undefined ||
      this.hashedFilesService.isHashed({ ...args, file, inputs, projectRoot })
      ? inputs
      : [...inputs, `{workspaceRoot}/${file}`];
  }

  /** The source input a registration names, else the workspace's `production`, else every file. */
  private selectSourceInput({
    namedInputs,
    pluginOptions,
  }: BuildTargetsArguments): string {
    return (
      pluginOptions.sourceInput ??
      (namedInputs[PRODUCTION_INPUT] ? PRODUCTION_INPUT : MEASURE_INPUT)
    );
  }

  // 🌎 Public Methods

  /**
   * The change report of one project, or of the whole repository without one. Never cached,
   * since it reads git history.
   */
  buildCompareTarget(
    configurationPath: string,
    projectDirectory?: string,
  ): InferredTarget {
    return {
      cache: false,
      executor: `${CODOMETER_NX_PLUGIN_NAME}:compare`,
      options: {
        config: configurationPath,
        ...(projectDirectory !== undefined && { projectDirectory }),
      },
    };
  }

  /** The targets of each project that holds its own configuration. */
  async buildTargets(
    args: BuildTargetsArguments,
  ): Promise<Map<string, InferredTargets>> {
    const { pluginOptions, projectRoots, workspaceRoot } = args;
    const { compareTargetName, configurationPath, projectConfigurationPath } =
      pluginOptions;
    const written = await this.writtenFilesService.list({
      projectConfigurationPath,
      projectRoots,
      workspaceRoot,
    });

    return new Map(
      written.map((files) => [
        files.projectRoot,
        {
          [pluginOptions.measureBuildTargetName]: this.buildMeasureBuildTarget(
            files,
            args,
          ),
          [pluginOptions.measureTargetName]:
            this.buildMeasureTarget(pluginOptions),
          ...(configurationPath !== undefined && {
            [compareTargetName]: this.buildCompareTarget(
              configurationPath,
              files.projectRoot,
            ),
          }),
        },
      ]),
    );
  }
}
