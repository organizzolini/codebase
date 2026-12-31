import { CALLIDESCOPE_OUTPUT_FORMATS } from "@callidescope/interface";
import { Injectable } from "@nestjs/common";

import { ConfigurationFileService } from "./modules/configuration-file/configuration-file.service";
import { InputService } from "./modules/input/input.service";
import { ProjectConfigurationService } from "./modules/project-configuration/project-configuration.service";
import { RunPlanService } from "./modules/run-plan/run-plan.service";

import type {
  HasProjectConfigurationArguments,
  LoadConfigurationArguments,
  LoadedCallidescopeConfiguration,
  LoadedProjectConfiguration,
  LoadProjectConfigurationsArguments,
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
  ResolveProjectLimitsArguments,
  RunMode,
} from "./configuration.types";
import type { ConfigurationFileReader } from "./modules/configuration-file/configuration-file.types";
import type { CallidescopeFormatOptions } from "./modules/input/input.types";
import type {
  AddressCommandOptions,
  CallidescopeCommandOptions,
  PreparedLookup,
  RunPreparation,
} from "./modules/run-plan/run-plan.types";
import type { CallidescopeConfiguration } from "@callidescope/interface";

/**
 * The one answer to "what is this run actually configured to do".
 *
 * Callers inject this rather than the collaborators behind it. Nearly every method forwards;
 * `resolveFormatOption` is the one with a decision of its own.
 */
@Injectable()
export class ConfigurationService implements ConfigurationFileReader {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationFileService: ConfigurationFileService,
    private readonly inputService: InputService,
    private readonly projectConfigurationService: ProjectConfigurationService,
    private readonly runPlanService: RunPlanService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Whether a file exists at exactly this path. */
  public configurationFileExists(filePath: string): boolean {
    return this.configurationFileService.configurationFileExists(filePath);
  }

  /** Whether a project has a configuration file of its own. */
  public hasProjectConfiguration(
    args: HasProjectConfigurationArguments,
  ): boolean {
    return this.projectConfigurationService.hasProjectConfiguration(args, this);
  }

  /**
   * Loads a configuration, and says what the file itself declared and which
   * file answered.
   */
  public async loadConfigurationFile(
    args: LoadConfigurationArguments,
  ): Promise<LoadedCallidescopeConfiguration> {
    return await this.configurationFileService.loadConfigurationFile(args);
  }

  /** Loads and validates every traced project's own configuration file. */
  public async loadProjectConfigurations(
    args: LoadProjectConfigurationsArguments,
  ): Promise<LoadedProjectConfiguration[]> {
    return await this.projectConfigurationService.loadProjectConfigurations(
      args,
      this,
    );
  }

  /** Splits a comma-separated flag value into its parts. */
  public parseCommaDelimitedOption(value: string | undefined): string[] {
    return this.inputService.parseCommaDelimitedOption(value);
  }

  /** Reads a flag that may have been written without a value. */
  public parseOptionalOption(value: string | undefined): string | undefined {
    return this.inputService.parseOptionalOption(value);
  }

  /** Reads a lookup's scoping flags into a configuration, rooted where the run was started. */
  public async prepareLookup(
    options: AddressCommandOptions,
    workspaceRoot: string,
  ): Promise<PreparedLookup> {
    return await this.runPlanService.prepareLookup(
      options,
      this,
      workspaceRoot,
    );
  }

  /** Reads a command line and its configuration into what the run will do, rooted where the run was started. */
  public async prepareRun(
    options: CallidescopeCommandOptions,
    workspaceRoot: string,
  ): Promise<RunPreparation> {
    return await this.runPlanService.prepareRun(options, this, workspaceRoot);
  }

  /** Prompts for several values at once, completing the list as it is typed. */
  public async promptForAutocompleteMultiselect(args: {
    message: string;
    subject: string;
    suggestions: readonly string[];
  }): Promise<string[]> {
    return await this.inputService.promptForAutocompleteMultiselect(args);
  }

  /** Prompts for one value out of a fixed set of choices. */
  public async promptForSelect<Choice extends string>(args: {
    choices: readonly Choice[];
    message: string;
    subject: string;
  }): Promise<Choice> {
    return await this.inputService.promptForSelect(args);
  }

  /** Reads the configuration path, refusing an absent or blank one by surface. */
  public requireConfigurationPath(
    path: string | undefined,
    surface: string,
  ): string {
    return this.inputService.requireConfigurationPath(path, surface);
  }

  /** Reads the project configuration path, refusing an absent or blank one by surface. */
  public requireProjectConfigurationPath(
    path: string | undefined,
    surface: string,
  ): string {
    return this.inputService.requireProjectConfigurationPath(path, surface);
  }

  /** Reads the project tsconfig path, refusing an absent or blank one by surface. */
  public requireProjectTsconfigPath(
    path: string | undefined,
    surface: string,
  ): string {
    return this.inputService.requireProjectTsconfigPath(path, surface);
  }

  /** Fills in every field a configuration file may leave out. */
  public resolveConfiguration(
    configuration: CallidescopeConfiguration,
  ): ResolvedCallidescopeConfiguration {
    return this.configurationFileService.resolveConfiguration(configuration);
  }

  /** The directories a run covers: the ones named, else the configured ones. */
  public resolveDirectories(args: {
    configured: string[];
    named: readonly string[] | undefined;
  }): string[] {
    return this.runPlanService.resolveDirectories(args);
  }

  /**
   * Fills `--format` in where wanted.
   * Offered, not required: scripted runs without a terminal keep the caller's default.
   */
  public async resolveFormatOption<Options extends CallidescopeFormatOptions>(
    options: Options,
  ): Promise<Options> {
    if (options.format !== undefined || !this.inputService.isAtTerminal()) {
      return options;
    }

    const format = await this.promptForSelect({
      choices: CALLIDESCOPE_OUTPUT_FORMATS,
      message: "Which output format?",
      subject: "An output format (--format)",
    });

    return { ...options, format };
  }

  /** Resolves the limits every traced project is judged against. */
  public resolveLimits(
    args: ResolveProjectLimitsArguments,
  ): ProjectLimitsLookup {
    return this.projectConfigurationService.resolveLimits(args);
  }

  /** Whether a run reads or rewrites the files its reports live in. */
  public touchesFiles(mode: RunMode): boolean {
    return this.runPlanService.touchesFiles(mode);
  }
}
