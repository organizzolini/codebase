import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@conformetry/configuration";
import { GenerationService } from "@conformetry/generation";
import { ReportingService } from "@conformetry/output";
import { ValidationService } from "@conformetry/validation";
import { Injectable } from "@nestjs/common";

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
  EXECUTION_OPTION_SURFACE,
  NX_CONFIGURATION_FILENAME,
  PLUGIN_OPTION_SURFACE,
} from "../options/options.constants";
import { OptionsService } from "../options/options.service";
import { PathsService } from "../paths/paths.service";

import { ProjectsService } from "./modules/projects/projects.service";
import {
  PROJECT_CONFIGURATION_FILENAME,
  TEMPLATE_HASH_SOURCE,
  WORKSPACE_PROJECT_ROOT,
} from "./plugin.constants";

import type { ConformetryPluginOptions } from "../options/options.types";
import type {
  InferredTargets,
  InferTargetsArguments,
  RunGeneratorArguments,
  RunValidationArguments,
  RunValidationResult,
} from "./plugin.types";
import type { Instance, TemplateDefinition } from "@conformetry/configuration";
import type { GeneratorDefinition } from "@conformetry/generation";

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
    private readonly instancesService: InstancesService,
    private readonly configurationService: ConfigurationService,
    private readonly generatorService: GeneratorService,
    private readonly generationService: GenerationService,
    private readonly optionsService: OptionsService,
    private readonly pathsService: PathsService,
    private readonly projectsService: ProjectsService,
    private readonly reportingService: ReportingService,
    private readonly validationService: ValidationService,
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
    const emittedFiles = await this.generatorService.emitPlugin({
      configurationPath: args.configurationPath,
      outputPath: DEFAULT_OUTPUT_PATH,
      packageName: DEFAULT_PACKAGE_NAME,
      projects: this.projectsService.listWorkspaceProjects(args.workspaceRoot),
    });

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

    for (const generator of configuration) {
      const templateDirectoryPath = path.resolve(
        args.workspaceRoot,
        generator.templatePath,
      );

      if (!existsSync(templateDirectoryPath)) {
        this.logger.warn(
          "🚫 Rejected a generator with a missing template",
          undefined,
          { generator: generator.name, templatePath: generator.templatePath },
        );
        throw new Error(
          `Generator ${generator.name} names a template at ${generator.templatePath}, which does not exist.`,
        );
      }
    }
  }

  /** Reads the workspace's `nx.json`, or nothing when there is none. */
  private readNxConfiguration(workspaceRoot: string): unknown {
    const nxConfigurationPath = path.resolve(
      workspaceRoot,
      NX_CONFIGURATION_FILENAME,
    );

    if (!existsSync(nxConfigurationPath)) {
      return undefined;
    }

    const parsed: unknown = JSON.parse(
      readFileSync(nxConfigurationPath, "utf8"),
    );

    return parsed;
  }

  /**
   * Finds a configured generator, shaped for the runtime.
   *
   * Hooks anchor to the same file the command line reads.
   */
  private async resolveGeneratorDefinition(args: {
    configurationPath: string;
    generatorName: string;
    workspaceRoot: string;
  }): Promise<{
    configurationDirectoryPath: string;
    definition: GeneratorDefinition;
    optionalInputNames: string[];
  }> {
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );
    const definition = configuration.find((generator) => {
      return generator.name === args.generatorName;
    });

    if (definition === undefined) {
      this.logger.error("🚫 Rejected an unknown generator", undefined, {
        generator: args.generatorName,
      });
      throw new Error(
        `Unknown conformetry generator: ${args.generatorName}. Configured generators: ${configuration.map((generator) => generator.name).join(", ")}.`,
      );
    }

    return {
      configurationDirectoryPath: path.dirname(args.configurationPath),
      definition: {
        // Forwarded only when declared, as the command line does, so a
        // generator with none reaches the runtime unchanged.
        ...(definition.hooks === undefined ? {} : { hooks: definition.hooks }),
        name: definition.name,
        templateDirectoryPath: path.resolve(
          args.workspaceRoot,
          definition.templatePath,
        ),
      },
      optionalInputNames: this.configurationService.describeInputs(
        definition.inputs,
      ).optionalNames,
    };
  }

  /**
   * Resolves this plugin's options against the workspace's registration.
   *
   * Nx passes options to `createNodes` but not to a generator, so `nx.json` supplies the path.
   */
  private resolveOptions(args: {
    configuration?: string;
    options: unknown;
    surface?: string;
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
        ...(args.configuration === undefined
          ? {}
          : { configurationPath: args.configuration }),
      },
      args.surface ?? PLUGIN_OPTION_SURFACE,
    );
  }

  /**
   * Inputs that invalidate validation when a template changes.
   *
   * Template files sit outside the configuration, so cache hits would survive edits.
   */
  private async resolveTemplateInputs(args: {
    configurationPath: string;
  }): Promise<(string | { runtime: string })[]> {
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );
    const templatePaths = [
      ...new Set(configuration.map((generator) => generator.templatePath)),
    ];

    return [
      ...templatePaths.map(
        (templatePath) => `{workspaceRoot}/${templatePath}/**/*`,
      ),
      { runtime: this.buildTemplateHashCommand(templatePaths) },
    ];
  }

  /** Reads every configured generator's template folder. */
  private async resolveTemplates(args: {
    configurationPath: string;
    workspaceRoot: string;
  }): Promise<TemplateDefinition[]> {
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );

    return configuration.map((generator) => {
      return this.configurationService.collectTemplate({
        name: generator.name,
        templatePath: path.resolve(args.workspaceRoot, generator.templatePath),
        threshold: generator.threshold,
      });
    });
  }

  // 🌎 Public Methods

  /**
   * Builds the command that digests the template folders.
   *
   * A Node program, not `find` and `shasum`, so it behaves the same everywhere.
   * The program travels base64-encoded, so no path can alter the shell command.
   */
  public buildTemplateHashCommand(templatePaths: string[]): string {
    const encoded = Buffer.from(
      this.buildTemplateHashProgram(templatePaths),
    ).toString("base64");

    return `node -e 'eval(Buffer.from("${encoded}","base64").toString())'`;
  }

  /** Builds the Node program that prints one digest of the template folders. */
  public buildTemplateHashProgram(templatePaths: string[]): string {
    return TEMPLATE_HASH_SOURCE.replace(
      "DIRECTORIES",
      JSON.stringify(templatePaths),
    );
  }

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
    const templateInputs = await this.resolveTemplateInputs({
      configurationPath,
    });
    const targetsByProjectRoot = new Map<string, InferredTargets>();
    const discoveryCache = new Map<string, Instance[]>();

    for (const projectConfigurationFile of args.projectConfigurationFiles.filter(
      (filePath) => {
        return path.basename(filePath) === PROJECT_CONFIGURATION_FILENAME;
      },
    )) {
      const project = this.projectsService.readProjectScope({
        projectConfigurationFile,
        workspaceRoot: args.workspaceRoot,
      });

      if (project.root === WORKSPACE_PROJECT_ROOT) {
        continue;
      }

      const instances = await this.instancesService.findProjectInstances({
        configurationPath,
        discoveryCache,
        project,
        workspaceRoot: args.workspaceRoot,
      });

      if (instances.length === 0) {
        continue;
      }

      targetsByProjectRoot.set(project.root, {
        [pluginOptions.validateTargetName]: {
          cache: true,
          executor: `${CONFORMETRY_NX_PLUGIN_NAME}:validate`,
          // The executor refuses to run against a drifted plugin, so the
          // configuration and the emitted plugin are inputs: without them a
          // cache hit would skip that check entirely. Every configured
          // template folder, and a hash of their contents, joins them for the
          // same reason — see `resolveTemplateInputs`.
          inputs: [
            "default",
            `{workspaceRoot}/${pluginOptions.configurationPath}`,
            `{workspaceRoot}/${DEFAULT_OUTPUT_PATH}/**/*`,
            ...templateInputs,
          ],
          options: {},
        },
      });
    }

    return targetsByProjectRoot;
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

    const { configurationDirectoryPath, definition, optionalInputNames } =
      await this.resolveGeneratorDefinition({
        configurationPath,
        generatorName: args.generatorName,
        workspaceRoot: args.workspaceRoot,
      });
    const adapters = this.adapterService.createAdapters({
      tree: args.tree,
      workspaceRoot: args.workspaceRoot,
    });
    const inputs = this.optionsService.resolveGeneratorInputs(args.options);
    const { generatedFilePaths } = await this.generationService.runGenerator({
      configurationDirectoryPath,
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
      optionalInputNames,
    });

    this.logger.info("✨ Generated instance files", undefined, {
      count: generatedFilePaths.length,
      generator: args.generatorName,
    });

    return generatedFilePaths;
  }

  /** Validates one project's instances and renders the report. */
  public async runValidation(
    args: RunValidationArguments,
  ): Promise<RunValidationResult> {
    const pluginOptions = this.resolveOptions({
      ...(args.configuration === undefined
        ? {}
        : { configuration: args.configuration }),
      options: args.options,
      surface: EXECUTION_OPTION_SURFACE,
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

    const result = this.validationService.validate({
      instances: await this.instancesService.findProjectInstances({
        configurationPath,
        project: args.project,
        workspaceRoot: args.workspaceRoot,
      }),
      ...(args.languageNames === undefined
        ? {}
        : { languageNames: args.languageNames }),
      templates: await this.resolveTemplates({
        configurationPath,
        workspaceRoot: args.workspaceRoot,
      }),
      ...(args.threshold === undefined ? {} : { threshold: args.threshold }),
    });

    this.logger.info("👔 Validated conformetry instances", undefined, {
      ok: result.ok,
    });

    return {
      ok: result.ok,
      report: this.reportingService.formatReport({
        fileResults: result.fileResults,
        scores: result.scores,
        workingDirectory: args.workspaceRoot,
      }),
    };
  }
}
