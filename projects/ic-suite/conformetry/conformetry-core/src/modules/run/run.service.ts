import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import {
  ConfigurationService,
  missingDirectoryError,
} from "@conformetry/input";
import { InventoryService, ReportingService } from "@conformetry/output";
import { Injectable } from "@nestjs/common";

import { GenerationService } from "../generation/generation.service";
import { ParentService } from "../generation/modules/parent/parent.service";
import { InstanceDiscoveryService } from "../instance-discovery/instance-discovery.service";
import { TemplateDiscoveryService } from "../template-discovery/template-discovery.service";
import { ValidationService } from "../validation/validation.service";

import { RunSelectionService } from "./run-selection.service";
import {
  describeNothingCompared,
  JSON_INDENT,
  NO_INSTANCE_MATCHES_MESSAGE,
  NO_INSTANCES_MESSAGE,
  NO_TEMPLATE_MATCHES_MESSAGE,
  NO_TEMPLATES_MESSAGE,
  rejectCommandLine,
  rejectConfiguration,
  rejectUnknownTemplate,
  REMOVED_GENERATOR_OPTION_MESSAGE,
} from "./run.constants";

import type { RunGeneratorResult } from "../generation/generation.types";
import type { RunValidationResult } from "../validation/validation.types";
import type {
  GenerateInstanceArguments,
  GenerateOutcome,
  GenerateRunArguments,
  ListInstancesArguments,
  ListTemplatesArguments,
  RejectedRun,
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
 * A refused run comes back as a `rejection`, never a throw, log, or exit code: the host reports it and decides what a failure means.
 */
@Injectable()
export class RunService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly generationService: GenerationService,
    private readonly instanceDiscoveryService: InstanceDiscoveryService,
    private readonly inventoryService: InventoryService,
    private readonly parentService: ParentService,
    private readonly reportingService: ReportingService,
    private readonly runSelectionService: RunSelectionService,
    private readonly templateDiscoveryService: TemplateDiscoveryService,
    private readonly validationService: ValidationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The template to render and the directory to write it into, or why neither could be settled. */
  private async chooseTemplate(
    configuration: ConformetryConfiguration,
    args: GenerateRunArguments,
  ): Promise<
    | RejectedRun
    | {
        definition: ConformetryGeneratorDefinition;
        directory: string;
        templateName: string;
      }
  > {
    const templateName = await this.runSelectionService.resolveTemplateName({
      configuration,
      templateName: args.template,
    });

    if (typeof templateName !== "string") {
      return templateName;
    }

    const definition = this.findDefinition(configuration, templateName);

    if ("rejection" in definition) {
      return definition;
    }

    const directory = this.readDirectory(args, definition);

    return typeof directory === "string"
      ? { definition, directory, templateName }
      : directory;
  }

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
          if (score.score >= score.threshold) {
            return `${score.instancePath} could not be wholly checked against ${score.templateName}`;
          }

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
  private findDefinition(
    configuration: ConformetryConfiguration,
    templateName: string,
  ): ConformetryGeneratorDefinition | RejectedRun {
    return (
      configuration.generators.find((generator) => {
        return generator.name === templateName;
      }) ??
      rejectUnknownTemplate({
        availableTemplateNames: configuration.generators.map((generator) => {
          return generator.name;
        }),
        templateName,
      })
    );
  }

  /** The configuration the user wrote, or a refusal saying why it could not be read. */
  private async readConfiguration(
    configurationPath: string,
  ): Promise<ConformetryConfiguration | RejectedRun> {
    try {
      return await this.configurationService.loadConformetryConfiguration(
        configurationPath,
      );
    } catch (error) {
      return rejectConfiguration(error);
    }
  }

  /**
   * The directory to write into, beneath the parent when one is named, or a refusal.
   *
   * Checked before any input is asked for. A directory that does not exist reads as empty, so the refusal names it.
   */
  private readDirectory(
    args: GenerateRunArguments,
    definition: ConformetryGeneratorDefinition,
  ): RejectedRun | string {
    if (args.directory === undefined) {
      return rejectCommandLine(
        missingDirectoryError({ generatorName: definition.name }).message,
      );
    }

    if (args.parent === undefined) {
      return args.directory;
    }

    try {
      return this.parentService.resolveParentDirectory({
        childFolder: this.parentService.resolveChildFolder(
          definition.instances[0]?.patterns,
        ),
        parent: args.parent,
        reader: {
          children: (folder) => {
            return existsSync(folder) ? readdirSync(folder) : [];
          },
          isFile: (entry) => statSync(entry).isFile(),
        },
        scopeRoot: args.directory,
      });
    } catch (error) {
      return rejectCommandLine(
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  /**
   * The template's inputs from the command line or a prompt, or a refusal naming the bad one.
   *
   * An input is required unless its definition marks it optional, and an optional one is never asked for.
   */
  private async resolveInputs(
    definition: ConformetryGeneratorDefinition,
    rawArguments: string[],
  ): Promise<
    | RejectedRun
    | { inputs: Record<string, string>; optionalInputNames: string[] }
  > {
    try {
      const { optionalNames, properties, requiredNames } =
        this.configurationService.describeInputs(definition.inputs);

      return {
        inputs: await this.configurationService.resolveGeneratorInputs({
          rawArguments,
          schema: { properties, required: requiredNames },
        }),
        optionalInputNames: optionalNames,
      };
    } catch (error) {
      return rejectCommandLine(
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  // 🌎 Public Methods

  /**
   * Resolves the template's inputs and writes its files.
   *
   * Refuses the removed `--generator` flag, since ignoring it would silently drop input.
   */
  public async generate(args: GenerateRunArguments): Promise<GenerateOutcome> {
    const isRemovedOption = args.rawArguments.some((argument) => {
      return argument === "--generator" || argument.startsWith("--generator=");
    });

    if (isRemovedOption) {
      return rejectCommandLine(REMOVED_GENERATOR_OPTION_MESSAGE);
    }

    const configurationPath =
      this.configurationService.resolveConfigurationPath(
        args.configurationPath,
      );
    const configuration = await this.readConfiguration(configurationPath);

    if ("rejection" in configuration) {
      return configuration;
    }

    const chosen = await this.chooseTemplate(configuration, args);

    if ("rejection" in chosen) {
      return chosen;
    }

    const { definition, directory, templateName } = chosen;
    const resolved = await this.resolveInputs(definition, args.rawArguments);

    if ("rejection" in resolved) {
      return resolved;
    }

    const result = await this.generateInstance({
      configurationPath,
      definition,
      inputs: resolved.inputs,
      instancePath: directory,
      optionalInputNames: resolved.optionalInputNames,
      workingDirectory: args.workingDirectory,
    });

    return { ...result, kind: "generated", templateName };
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
      ...(args.optionalInputNames === undefined
        ? {}
        : { optionalInputNames: args.optionalInputNames }),
    });
  }

  /** The listing of every instance found, the sentence saying there are none, or a refusal. */
  public async listInstances(
    args: ListInstancesArguments,
  ): Promise<RejectedRun | string> {
    const configuration = await this.readConfiguration(args.configurationPath);

    if ("rejection" in configuration) {
      return configuration;
    }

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

  /** The listing of every template declared, the sentence saying there are none, or a refusal. */
  public async listTemplates(
    args: ListTemplatesArguments,
  ): Promise<RejectedRun | string> {
    const configuration = await this.readConfiguration(args.configurationPath);

    if ("rejection" in configuration) {
      return configuration;
    }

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
   * A run that finds no instance is reported as such rather than as a pass.
   */
  public async validate(args: ValidateRunArguments): Promise<ValidateOutcome> {
    const configuration = await this.readConfiguration(args.configurationPath);

    if ("rejection" in configuration) {
      return configuration;
    }

    const selectedTemplates = await this.runSelectionService.selectTemplates({
      configuration,
      templateNames: args.templateNames,
    });

    if (selectedTemplates !== undefined && "rejection" in selectedTemplates) {
      return selectedTemplates;
    }

    const instances = this.runSelectionService.selectInstances({
      configuration,
      instanceGlobs: args.instanceGlobs,
      selectedTemplates,
      workingDirectory: args.workingDirectory,
    });

    if (instances.length === 0) {
      return this.runSelectionService.describeEmptySelection({
        configuration,
        instanceGlobs: args.instanceGlobs,
        selectedTemplates,
      });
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
      python: {
        ...args.configuration.python,
        workingDirectory: args.workingDirectory,
      },
      templates: this.templateDiscoveryService.collectTemplates({
        configuration: args.configuration,
        workingDirectory: args.workingDirectory,
      }),
      ...(args.threshold === undefined ? {} : { threshold: args.threshold }),
    });

    const languageNames = args.languageNames ?? [];
    // Files are checked to exist whatever the language, so a finding still counts.
    const isNothingChecked =
      languageNames.length > 0 &&
      result.comparedCount === 0 &&
      result.fileResults.length === 0 &&
      result.ok;

    return {
      checkedCount: isNothingChecked ? 0 : result.checkedPaths.length,
      failed: !result.ok,
      failedCount: result.scores.filter((score) => !score.ok).length,
      failureMessage: result.ok ? undefined : this.describeFailure(result),
      kind: "validated",
      report: isNothingChecked
        ? describeNothingCompared(languageNames)
        : this.reportingService.formatReport({
            fileResults: result.fileResults,
            scores: result.scores,
            total: result.total,
            workingDirectory: args.workingDirectory,
          }),
      unmatchedCount: result.unmatched.length,
    };
  }
}
