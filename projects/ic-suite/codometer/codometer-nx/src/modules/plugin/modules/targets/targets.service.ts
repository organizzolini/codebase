import { Injectable } from "@nestjs/common";

import { CODOMETER_NX_PLUGIN_NAME } from "../../../options/options.constants";
import { MEASURE_INPUT, PRODUCTION_INPUT } from "../../plugin.constants";
import { HashedFilesService } from "../hashed-files/hashed-files.service";
import { MeasurementFilesService } from "../measurement-files/measurement-files.service";

import { WeighedInputsService } from "./modules/weighed-inputs/weighed-inputs.service";

import type { PluginInput } from "../../../options/options.types";
import type { InferredTarget, InferredTargets } from "../../plugin.types";
import type { ListMissingArguments } from "../hashed-files/hashed-files.types";
import type { MeasurementFiles } from "../measurement-files/measurement-files.types";
import type { BuildTargetsArguments } from "./targets.types";

/**
 * Builds the targets inferred onto a project: what each runs, hashes, and writes.
 */
@Injectable()
export class TargetsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly hashedFilesService: HashedFilesService,
    private readonly measurementFilesService: MeasurementFilesService,
    private readonly weighedInputsService: WeighedInputsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The inputs, and each of these files that none of them matches. */
  private addMissing(
    files: readonly string[],
    inputs: readonly PluginInput[],
    args: Omit<ListMissingArguments, "inputs">,
  ): PluginInput[] {
    const missing = this.hashedFilesService.listMissing(files, {
      ...args,
      inputs,
    });

    return [...inputs, ...missing.map((file) => `{workspaceRoot}/${file}`)];
  }

  /**
   * The build gate: `--check weigh` waits for the build, since sizes are read from its output. Its `write` updates the markdown too.
   */
  private buildMeasureBuildTarget(
    files: MeasurementFiles,
    args: BuildTargetsArguments,
  ): InferredTarget {
    const { buildTargetName, projectConfigurationPath } = args.pluginOptions;
    const { isRestorable, isTracked, json, markdown } = files;
    // Whatever is there is weighed, which Nx has no task to hash after.
    const needsNoBuild = buildTargetName === false;
    const isWritten = json !== undefined || markdown !== undefined;

    return {
      cache: isTracked && isRestorable && !needsNoBuild,
      configurations: {
        check: { check: "weigh" },
        ...(isWritten && {
          write: markdown === undefined ? {} : { outputMarkdown: true },
        }),
      },
      defaultConfiguration: "check",
      ...(!needsNoBuild && { dependsOn: [buildTargetName] }),
      executor: `${CODOMETER_NX_PLUGIN_NAME}:measure`,
      inputs: this.listBuildInputs(files, args),
      options: {
        ...(needsNoBuild && { skipBuildCheck: true }),
        config: projectConfigurationPath,
        ...(json !== undefined && { outputJson: true }),
      },
      outputs: [json, markdown].flatMap((file) => file?.output?.output ?? []),
    };
  }

  /**
   * The source gate: `--check limits` measures the source alone, needing no build.
   */
  private buildMeasureTarget(
    { isTracked, projectRoot, sources }: MeasurementFiles,
    args: BuildTargetsArguments,
  ): InferredTarget {
    const { inputs, projectConfigurationPath } = args.pluginOptions;
    const folder = projectRoot === "." ? "" : `${projectRoot}/`;
    const isShared = this.listNested(projectRoot, args).length > 0;

    return {
      cache: isTracked,
      configurations: { check: {} },
      defaultConfiguration: "check",
      executor: `${CODOMETER_NX_PLUGIN_NAME}:measure`,
      inputs: this.addMissing(
        sources,
        [
          MEASURE_INPUT,
          ...(isShared ? [`{workspaceRoot}/${folder}**/*`] : []),
          ...inputs,
        ],
        { ...args, projectRoot },
      ),
      options: { check: "limits", config: projectConfigurationPath },
      outputs: [],
    };
  }

  /** Whether a project is in the folder of another. */
  private isIn(root: string, folder: string): boolean {
    return root !== folder && (folder === "." || root.startsWith(`${folder}/`));
  }

  /**
   * What the build measure hashes: its source and that of projects within, what it weighs, and the markdown it edits, never its report.
   */
  private listBuildInputs(
    { json, markdown, projectRoot, sources, weighed }: MeasurementFiles,
    args: BuildTargetsArguments,
  ): PluginInput[] {
    const sourceInput = this.selectSourceInput(args);
    const report = json?.output?.output;
    const written = markdown?.output?.path;

    return this.addMissing(
      [...(written === undefined ? [] : [written]), ...sources],
      [
        sourceInput,
        `^${sourceInput}`,
        ...(report?.startsWith("{projectRoot}/") ? [`!${report}`] : []),
        ...args.pluginOptions.inputs,
        ...this.weighedInputsService.list({
          globs: weighed,
          nested: this.listNested(projectRoot, args),
          report: json?.output?.path,
        }),
      ],
      { ...args, projectRoot },
    );
  }

  /** The outermost projects in a project's folder, which is measured whole though Nx keeps them apart. */
  private listNested(
    projectRoot: string,
    { projectRoots }: BuildTargetsArguments,
  ): string[] {
    const nested = projectRoots.filter((root) => this.isIn(root, projectRoot));

    return nested.filter(
      (root) => !nested.some((other) => this.isIn(root, other)),
    );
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
    const { compared, pluginOptions, projectRoots, workspaceRoot } = args;
    const { compareTargetName, configurationPath, projectConfigurationPath } =
      pluginOptions;
    const written = await this.measurementFilesService.list({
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
          [pluginOptions.measureTargetName]: this.buildMeasureTarget(
            files,
            args,
          ),
          ...(configurationPath !== undefined &&
            compared.has(files.projectRoot) && {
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
