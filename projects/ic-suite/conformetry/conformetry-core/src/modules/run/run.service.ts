import path from "node:path";

import { ConfigurationService } from "@conformetry/input";
import { InventoryService, ReportingService } from "@conformetry/output";
import { Injectable } from "@nestjs/common";

import { GenerationService } from "../generation/generation.service";
import { InstanceDiscoveryService } from "../instance-discovery/instance-discovery.service";
import { TemplateDiscoveryService } from "../template-discovery/template-discovery.service";
import { ValidationService } from "../validation/validation.service";

import { RunSelectionService } from "./run-selection.service";
import {
  JSON_INDENT,
  MissingDirectoryError,
  NO_INSTANCE_MATCHES_MESSAGE,
  NO_INSTANCES_MESSAGE,
  NO_TEMPLATE_MATCHES_MESSAGE,
  NO_TEMPLATES_MESSAGE,
  RemovedGeneratorOptionError,
  UnknownTemplateError,
} from "./run.constants";

import type { RunGeneratorResult } from "../generation/generation.types";
import type { RunValidationResult } from "../validation/validation.types";
import type {
  GeneratedRun,
  GenerateInstanceArguments,
  GenerateRunArguments,
  ListInstancesArguments,
  ListTemplatesArguments,
  ValidatedRun,
  ValidateInstancesArguments,
  ValidateOutcome,
  ValidateRunArguments,
} from "./run.types";
import type {
  ConformetryConfiguration,
  ConformetryGeneratorDefinition,
} from "@conformetry/interface";

/**
 * The run behind every host: resolves the configuration, analyzes, renders through the output layer, and writes.
 *
 * Failures come back as typed errors and notices as results, never as logs or exit codes: the host reports them and decides what a failure means.
 */
@Injectable()
export class RunService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly generationService: GenerationService,
    private readonly instanceDiscoveryService: InstanceDiscoveryService,
    private readonly inventoryService: InventoryService,
    private readonly reportingService: ReportingService,
    private readonly runSelectionService: RunSelectionService,
    private readonly templateDiscoveryService: TemplateDiscoveryService,
    private readonly validationService: ValidationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Names each failed instance and the reason the run failed.
   *
   * Findings can print for passing instances, so the message names the failures.
   */
  private describeFailure(result: RunValidationResult): string {
    const reasons = [
      ...result.scores
        .filter((score) => !score.ok)
        .map((score) => {
          return `${score.instancePath} scored ${this.reportingService.formatPercentage(score.score)} against ${score.templateName} (threshold ${this.reportingService.formatPercentage(score.threshold)})`;
        }),
      ...(result.unmatched.length === 0
        ? []
        : [
            `${String(result.unmatched.length)} instance(s) matched no template`,
          ]),
    ];

    return `Validation failed: ${reasons.join("; ")}.`;
  }

  /**
   * The configured template of that name, or a refusal listing the real ones.
   */
  private requireDefinition(
    configuration: ConformetryConfiguration,
    templateName: string,
  ): ConformetryGeneratorDefinition {
    const definition = configuration.find((generator) => {
      return generator.name === templateName;
    });

    if (definition === undefined) {
      throw new UnknownTemplateError({
        availableTemplateNames: configuration.map((generator) => {
          return generator.name;
        }),
        templateName,
      });
    }

    return definition;
  }

  /**
   * The directory to write into, or a refusal when none was named.
   *
   * Checked before any input is asked for.
   */
  private requireDirectory(
    directory: string | undefined,
    templateName: string,
  ): string {
    if (directory === undefined) {
      throw new MissingDirectoryError(templateName);
    }

    return directory;
  }

  // 🌎 Public Methods

  /**
   * Resolves the template's inputs and writes its files.
   *
   * Refuses the removed `--generator` flag, since ignoring it would silently drop input.
   */
  public async generate(args: GenerateRunArguments): Promise<GeneratedRun> {
    const isRemovedOption = args.rawArguments.some((argument) => {
      return argument === "--generator" || argument.startsWith("--generator=");
    });

    if (isRemovedOption) {
      throw new RemovedGeneratorOptionError();
    }

    const configurationPath =
      this.configurationService.resolveConfigurationPath(
        args.configurationPath,
      );
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        configurationPath,
      );
    const templateName = await this.runSelectionService.resolveTemplateName({
      configuration,
      templateName: args.template,
    });
    const definition = this.requireDefinition(configuration, templateName);
    const directory = this.requireDirectory(args.directory, definition.name);
    // Every input is required: mustache renders a missing placeholder as empty
    // rather than failing, so an optional input would silently leave a hole.
    const inputs = await this.configurationService.resolveGeneratorInputs({
      rawArguments: args.rawArguments,
      schema: {
        properties: definition.inputs,
        required: Object.keys(definition.inputs),
      },
    });
    const result = await this.generateInstance({
      configurationPath,
      definition,
      inputs,
      instancePath: directory,
      workingDirectory: args.workingDirectory,
    });

    return { ...result, templateName };
  }

  /**
   * Renders one configured template into a directory, through the host's own filesystem and formatter when it brings them.
   *
   * Hooks anchor to the configuration file's directory, and the template path to the working directory.
   */
  public async generateInstance(
    args: GenerateInstanceArguments,
  ): Promise<RunGeneratorResult> {
    return this.generationService.runGenerator({
      configurationDirectoryPath: path.dirname(args.configurationPath),
      definition: {
        // Forwarded only when declared, so a generator with none reaches the
        // runtime exactly as it did before hooks existed.
        ...(args.definition.hooks === undefined
          ? {}
          : { hooks: args.definition.hooks }),
        name: args.definition.name,
        templateDirectoryPath: path.resolve(
          args.workingDirectory,
          args.definition.templatePath,
        ),
      },
      ...(args.filesystem === undefined ? {} : { filesystem: args.filesystem }),
      ...(args.formatter === undefined ? {} : { formatter: args.formatter }),
      inputs: args.inputs,
      instancePath: args.instancePath,
    });
  }

  /** The listing of every instance found, or the sentence saying there are none. */
  public async listInstances(args: ListInstancesArguments): Promise<string> {
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );
    const instances = this.inventoryService.shortenInstancePaths({
      instances: this.instanceDiscoveryService.resolveInventoriedInstances({
        configuration,
        ...(args.templateNames === undefined
          ? {}
          : { templateNames: args.templateNames }),
        workingDirectory: args.workingDirectory,
      }),
      workingDirectory: args.workingDirectory,
    });

    if (args.json === true) {
      return JSON.stringify(instances, undefined, JSON_INDENT);
    }

    if (instances.length === 0) {
      return args.templateNames === undefined
        ? NO_INSTANCES_MESSAGE
        : NO_INSTANCE_MATCHES_MESSAGE;
    }

    return this.inventoryService.describeInstances(instances).join("\n");
  }

  /** The listing of every template declared, or the sentence saying there are none. */
  public async listTemplates(args: ListTemplatesArguments): Promise<string> {
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );
    const templates = this.inventoryService.shortenTemplatePairings({
      templates: this.instanceDiscoveryService.resolveInventoriedTemplates({
        configuration,
        ...(args.instancePatterns === undefined
          ? {}
          : { instancePatterns: args.instancePatterns }),
        workingDirectory: args.workingDirectory,
      }),
      workingDirectory: args.workingDirectory,
    });

    if (args.json === true) {
      return JSON.stringify(templates, undefined, JSON_INDENT);
    }

    if (templates.length === 0) {
      return args.instancePatterns === undefined
        ? NO_TEMPLATES_MESSAGE
        : NO_TEMPLATE_MATCHES_MESSAGE;
    }

    return this.inventoryService
      .describeTemplates({
        showInstances: args.instancePatterns !== undefined,
        templates,
      })
      .join("\n");
  }

  /**
   * Narrows the run to the selected templates and instances, then validates.
   *
   * A narrowing that matches nothing is reported as such rather than as a pass.
   */
  public async validate(args: ValidateRunArguments): Promise<ValidateOutcome> {
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );
    const selectedTemplates = await this.runSelectionService.selectTemplates({
      configuration,
      templateNames: args.templateNames,
    });
    const instances = this.runSelectionService.selectInstances({
      configuration,
      instanceGlobs: args.instanceGlobs,
      selectedTemplates,
      workingDirectory: args.workingDirectory,
    });

    if (selectedTemplates !== undefined && instances.length === 0) {
      return this.runSelectionService.describeEmptySelection(selectedTemplates);
    }

    return this.validateInstances({
      configuration: selectedTemplates ?? configuration,
      instances,
      languageNames: args.languageNames,
      threshold: args.threshold,
      workingDirectory: args.workingDirectory,
    });
  }

  /**
   * Measures instances against the configured templates and renders the report.
   *
   * The templates are read from the configuration, each path against the working directory.
   */
  public validateInstances(args: ValidateInstancesArguments): ValidatedRun {
    const result = this.validationService.validate({
      instances: args.instances,
      ...(args.languageNames === undefined
        ? {}
        : { languageNames: args.languageNames }),
      templates: this.templateDiscoveryService.collectTemplates({
        configuration: args.configuration,
        workingDirectory: args.workingDirectory,
      }),
      ...(args.threshold === undefined ? {} : { threshold: args.threshold }),
    });

    return {
      checkedCount: result.checkedPaths.length,
      failedCount: result.scores.filter((score) => !score.ok).length,
      failureMessage: result.ok ? undefined : this.describeFailure(result),
      kind: "validated",
      ok: result.ok,
      report: this.reportingService.formatReport({
        fileResults: result.fileResults,
        scores: result.scores,
        total: result.total,
        workingDirectory: args.workingDirectory,
      }),
      unmatchedCount: result.unmatched.length,
    };
  }
}
