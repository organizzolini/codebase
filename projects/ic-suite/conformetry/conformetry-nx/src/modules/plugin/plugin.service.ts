import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { RunService, TemplateDiscoveryService } from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { MissingTemplateError } from "@conformetry/interface";
import { Injectable } from "@nestjs/common";
import { logger as nxLogger, readJsonFile } from "@nx/devkit";

import { LoggerService } from "@codebase/observability";

import { AdapterService } from "../adapter/adapter.service";
import {
  DEFAULT_OUTPUT_PATH,
  DEFAULT_PACKAGE_NAME,
} from "../generator/generator.constants";
import { GeneratorService } from "../generator/generator.service";
import { InstancesService } from "../instances/instances.service";
import {
  CONFORMETRY_NX_PLUGIN_NAME,
  NX_CONFIGURATION_FILENAME,
  PLUGIN_OPTION_SURFACE,
} from "../options/options.constants";
import { OptionsService } from "../options/options.service";
import { PathsService } from "../paths/paths.service";

import { CacheInputsService } from "./modules/cache-inputs/cache-inputs.service";
import { ProjectsService } from "./modules/projects/projects.service";
import { NAMED_INSTANCE_COUNT } from "./plugin.constants";

import type { EmittedFile } from "../generator/generator.types";
import type {
  FindUncheckedInstancesArguments,
  ProjectScope,
} from "../instances/instances.types";
import type { ConformetryPluginOptions } from "../options/options.types";
import type { InferredInput } from "./modules/cache-inputs/cache-inputs.types";
import type {
  InferredTargets,
  InferTargetsArguments,
  ListInputsArguments,
  RunGeneratorArguments,
  RunValidationArguments,
  RunValidationResult,
} from "./plugin.types";
import type { Instance } from "@conformetry/core";
import type { ConformetryGeneratorDefinition } from "@conformetry/interface";

/**
 * The plugin's whole surface: infer targets, generate, validate.
 *
 * Every entry point resolves the plugin's options and the conformetry
 * configuration itself rather than taking them apart, so the Nx-facing
 * functions in `index.ts` stay thin wrappers with no logic of their own.
 */
@Injectable()
export class PluginService {
  // 🏗 Dependency Injection

  constructor(
    private readonly adapterService: AdapterService,
    private readonly cacheInputsService: CacheInputsService,
    private readonly instancesService: InstancesService,
    private readonly configurationService: ConfigurationService,
    private readonly generatorService: GeneratorService,
    private readonly optionsService: OptionsService,
    private readonly pathsService: PathsService,
    private readonly projectsService: ProjectsService,
    private readonly runService: RunService,
    private readonly templateDiscoveryService: TemplateDiscoveryService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(PluginService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Fails when the emitted Nx plugin no longer matches the configuration.
   *
   * Compares here, so commands never run against a stale plugin.
   */
  private async assertEmittedPluginCurrent(args: {
    configurationPath: string;
    workspaceRoot: string;
  }): Promise<void> {
    const emittedFiles = await this.emitExpectedPlugin(
      args.configurationPath,
      this.projectsService.listWorkspaceProjects(args.workspaceRoot),
    );

    for (const emittedFile of emittedFiles) {
      const absolutePath = path.resolve(
        args.workspaceRoot,
        emittedFile.filePath,
      );
      const onDisk = existsSync(absolutePath)
        ? readFileSync(absolutePath, "utf8")
        : undefined;

      if (onDisk !== emittedFile.content) {
        this.logger.warn(
          "🚫 Rejected a stale conformetry generator plugin",
          undefined,
          { filePath: emittedFile.filePath },
        );
        throw new Error(
          `${emittedFile.filePath} is out of date with ${args.configurationPath}. Run \`nx sync\` to regenerate the conformetry generator plugin.`,
        );
      }
    }
  }

  /** Fails fast when the plugin would run against a stale or broken setup. */
  private async assertPluginInSync(args: {
    configurationPath: string;
    workspaceRoot: string;
  }): Promise<void> {
    await this.assertTemplatesExist(args);
    await this.assertEmittedPluginCurrent(args);
  }

  /**
   * Fails when a generator's template directory is missing.
   *
   * The drift check cannot see templates, so this catches them.
   */
  private async assertTemplatesExist(args: {
    configurationPath: string;
    workspaceRoot: string;
  }): Promise<void> {
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );

    try {
      this.templateDiscoveryService.assertTemplatesExist({
        configuration,
        workingDirectory: args.workspaceRoot,
      });
    } catch (error) {
      if (error instanceof MissingTemplateError) {
        this.logger.warn(
          "🚫 Rejected a generator with a missing template",
          undefined,
          { generator: error.generatorName, templatePath: error.templatePath },
        );
      }

      throw error;
    }
  }

  /** The generator plugin these projects should have on disk. */
  private async emitExpectedPlugin(
    configurationPath: string,
    projects: ProjectScope[],
  ): Promise<EmittedFile[]> {
    return this.generatorService.emitPlugin({
      configurationPath,
      outputPath: DEFAULT_OUTPUT_PATH,
      packageName: DEFAULT_PACKAGE_NAME,
      projects,
    });
  }

  /** What the validation of each project with instances reads. */
  private async listInputs({
    configuration,
    configurationPath,
    instances,
    matched: { excludedProjects, projectRoots, projects },
    workspaceRoot,
  }: ListInputsArguments): Promise<Map<string, InferredInput[]>> {
    const shared = this.cacheInputsService.list({
      configuration,
      configurationPath,
      expectedPlugin: await this.emitExpectedPlugin(configurationPath, [
        ...projects,
        ...excludedProjects,
      ]),
      workspaceRoot,
    });
    const own = this.cacheInputsService.listOfInstances({
      configuration,
      instances,
      projectRoots,
      workspaceRoot,
    });

    return new Map(
      [...own].map(([root, inputs]) => [root, [...shared, ...inputs]]),
    );
  }

  /** Reads the workspace's `nx.json`, or nothing when there is none. */
  private readNxConfiguration(workspaceRoot: string): unknown {
    const nxConfigurationPath = path.resolve(
      workspaceRoot,
      NX_CONFIGURATION_FILENAME,
    );

    return existsSync(nxConfigurationPath)
      ? readJsonFile(nxConfigurationPath)
      : undefined;
  }

  /** Finds a configured generator by name, or refuses naming the real ones. */
  private async resolveGeneratorDefinition(args: {
    configurationPath: string;
    generatorName: string;
  }): Promise<ConformetryGeneratorDefinition> {
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );
    const definition = configuration.generators.find((generator) => {
      return generator.name === args.generatorName;
    });

    if (definition === undefined) {
      this.logger.error("🚫 Rejected an unknown generator", undefined, {
        generator: args.generatorName,
      });
      throw new Error(
        `Unknown conformetry generator: ${args.generatorName}. Configured generators: ${configuration.generators.map((generator) => generator.name).join(", ")}.`,
      );
    }

    return definition;
  }

  /**
   * Resolves this plugin's options against the workspace's registration.
   *
   * Nx passes options to `createNodes` but not to a generator, so `nx.json` supplies the path.
   */
  private resolveOptions(args: {
    options: unknown;
    workspaceRoot: string;
  }): ConformetryPluginOptions {
    const registered = this.optionsService.readRegisteredConfigurationPath(
      this.readNxConfiguration(args.workspaceRoot),
    );
    const passed: Record<string, unknown> =
      typeof args.options === "object" && args.options !== null
        ? { ...args.options }
        : {};

    return this.optionsService.resolvePluginOptions(
      {
        ...(registered === undefined ? {} : { configurationPath: registered }),
        ...passed,
      },
      PLUGIN_OPTION_SURFACE,
    );
  }

  /** Says which instances no target checks. */
  private warnOfUncheckedInstances(
    args: FindUncheckedInstancesArguments,
  ): void {
    const instances = this.instancesService.findUncheckedInstances(args);

    if (instances.length === 0) return;

    const named = instances.slice(0, NAMED_INSTANCE_COUNT);
    const others = instances.length - named.length;

    nxLogger.warn(
      `👔 Left ${instances.length} ${instances.length === 1 ? "instance" : "instances"} unchecked, as no project given to @conformetry/nx holds them: ${named.join(", ")}${others === 0 ? "" : ` and ${others} more`}. Declare a project around them, let the plugin's registration in nx.json include theirs, or exclude them from their instance group.`,
    );
  }

  // 🌎 Public Methods

  /**
   * Infers a validation target onto each project with instances.
   *
   * Empty targets still cost a task in every `run-many`.
   */
  public async inferTargets(
    args: InferTargetsArguments,
  ): Promise<Map<string, InferredTargets>> {
    const pluginOptions = this.resolveOptions({
      options: args.options,
      workspaceRoot: args.workspaceRoot,
    });
    const configurationPath = path.resolve(
      args.workspaceRoot,
      pluginOptions.configurationPath,
    );
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        configurationPath,
      );
    const matched = await this.projectsService.readProjects({
      files: args.projectConfigurationFiles,
      workspaceRoot: args.workspaceRoot,
    });
    const search = {
      configuration,
      discoveryCache: new Map<string, Instance[]>(),
      workspaceRoot: args.workspaceRoot,
      ...matched,
    };

    this.warnOfUncheckedInstances(search);

    const inputsByProject = await this.listInputs({
      configuration,
      configurationPath,
      instances: this.instancesService.findInstancesByProject(search),
      matched,
      workspaceRoot: args.workspaceRoot,
    });

    return new Map(
      [...inputsByProject].map(([projectRoot, inputs]) => [
        projectRoot,
        {
          [pluginOptions.validateTargetName]: {
            cache: true,
            executor: `${CONFORMETRY_NX_PLUGIN_NAME}:validate`,
            inputs,
            options: {},
          },
        },
      ]),
    );
  }

  /**
   * Runs one configured generator against an Nx tree.
   *
   * Writes go to the tree, not disk, so `--dry-run` is honest.
   */
  public async runGenerator(args: RunGeneratorArguments): Promise<string[]> {
    const pluginOptions = this.resolveOptions({
      options: args.options,
      workspaceRoot: args.workspaceRoot,
    });
    const configurationPath = path.resolve(
      args.workspaceRoot,
      pluginOptions.configurationPath,
    );
    await this.assertPluginInSync({
      configurationPath,
      workspaceRoot: args.workspaceRoot,
    });

    const definition = await this.resolveGeneratorDefinition({
      configurationPath,
      generatorName: args.generatorName,
    });
    const adapters = this.adapterService.createAdapters({
      tree: args.tree,
      workspaceRoot: args.workspaceRoot,
    });
    const inputs = this.optionsService.resolveGeneratorInputs(args.options);
    const { generatedFilePaths } = await this.runService.generateInstance({
      configurationPath,
      definition,
      filesystem: adapters.filesystem,
      formatter: adapters.formatter,
      inputs,
      instancePath: await this.pathsService.resolveGenerationPath({
        configurationPath,
        generatorName: args.generatorName,
        inputs,
        tree: args.tree,
        workspaceRoot: args.workspaceRoot,
      }),
      optionalInputNames: this.configurationService.describeInputs(
        definition.inputs,
      ).optionalNames,
      workingDirectory: args.workspaceRoot,
    });

    this.logger.info("✨ Generated instance files", undefined, {
      count: generatedFilePaths.length,
      generator: args.generatorName,
    });

    return generatedFilePaths;
  }

  /** Validates one project's instances and renders the report, or says there were none. */
  public async runValidation(
    args: RunValidationArguments,
  ): Promise<RunValidationResult> {
    const threshold =
      args.threshold === undefined
        ? undefined
        : this.configurationService.parseThresholdOption(
            String(args.threshold),
          );
    const pluginOptions = this.resolveOptions({
      options: args.options,
      workspaceRoot: args.workspaceRoot,
    });
    const configurationPath = path.resolve(
      args.workspaceRoot,
      pluginOptions.configurationPath,
    );
    await this.assertPluginInSync({
      configurationPath,
      workspaceRoot: args.workspaceRoot,
    });

    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        configurationPath,
      );
    const instances = this.instancesService.findProjectInstances({
      configuration,
      project: args.project,
      workspaceRoot: args.workspaceRoot,
    });

    if (instances.length === 0) {
      this.logger.info("🫙 Validated nothing", undefined, {
        project: args.project.name,
      });

      return {
        ok: true,
        report: `No instances belong to ${args.project.name}, so nothing was checked.`,
      };
    }

    const result = this.runService.validateInstances({
      configuration,
      instances,
      languageNames: args.languageNames,
      threshold,
      workingDirectory: args.workspaceRoot,
    });

    const ok = !result.failed;

    this.logger.info("👔 Validated conformetry instances", undefined, { ok });

    return { ok, report: result.report };
  }
}
