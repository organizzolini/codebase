import path from "node:path";

import { Injectable } from "@nestjs/common";

import { InstanceDiscoveryService } from "../instance-discovery/instance-discovery.service";
import { LanguagesService } from "../languages/languages.service";
import { DEFAULT_PYTHON_COMMAND } from "../languages/modules/python/python.constants";
import { TemplateDiscoveryService } from "../template-discovery/template-discovery.service";

import { FilesService } from "./modules/files/files.service";
import { RunnerService } from "./modules/runner/runner.service";
import { ValidationDeduplicationService } from "./modules/validation-deduplication/validation-deduplication.service";
import { ValidationFindingsService } from "./modules/validation-findings/validation-findings.service";
import { ValidationScoringService } from "./modules/validation-scoring/validation-scoring.service";

import type {
  MatchedInstance,
  UnmatchedInstance,
} from "../instance-discovery/instance-discovery.types";
import type {
  ConformetryLanguageValidator,
  PythonInterpreter,
} from "../languages/languages.types";
import type { TemplateDefinition } from "../template-discovery/template-discovery.types";
import type {
  InstanceFileResults,
  PlaceholderInference,
  RunValidationArguments,
  RunValidationResult,
} from "./validation.types";
import type { InstanceScore } from "@conformetry/interface";

/**
 * Runs a conformetry validation: matches instances, checks files, then compares contents.
 *
 * Instances come from the caller, so the package need not scan one repository's layout.
 */
@Injectable()
export class ValidationService {
  // 🏗 Dependency Injection

  constructor(
    private readonly instanceDiscoveryService: InstanceDiscoveryService,
    private readonly filesService: FilesService,
    private readonly languagesService: LanguagesService,
    private readonly runnerService: RunnerService,
    private readonly templateDiscoveryService: TemplateDiscoveryService,
    private readonly validationDeduplicationService: ValidationDeduplicationService,
    private readonly validationFindingsService: ValidationFindingsService,
    private readonly validationScoringService: ValidationScoringService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Gathers the deduplicated and unmatched findings into the run's verdict. */
  private assembleResult(args: {
    groups: InstanceFileResults[];
    matched: MatchedInstance[];
    scores: InstanceScore[];
    templates: TemplateDefinition[];
    unmatched: UnmatchedInstance[];
  }): RunValidationResult {
    const { matched, scores, unmatched } = args;
    const run = this.validationScoringService.scoreRun({
      fileResults: [
        ...this.validationDeduplicationService.deduplicate(args.groups),
        ...this.validationFindingsService.buildUnmatchedResults({
          templates: args.templates,
          unmatched,
        }),
      ],
      scores,
    });

    return {
      checkedPaths: matched.map((instance) => {
        return instance.instance.path;
      }),
      comparedCount: args.groups.reduce((total, group) => {
        return total + group.comparedCount;
      }, 0),
      fileResults: run.fileResults,
      // An unmatched instance always fails: no template explains it, so there
      // is no threshold it could be held to in the first place.
      ok: unmatched.length === 0 && scores.every((score) => score.ok),
      scores,
      total: run.total,
      unmatched,
    };
  }

  /**
   * Checks one instance's files exist, then compares the documents the validators claim.
   *
   * File existence comes first, since a missing file cannot be compared.
   */
  private compareInstance(args: {
    instance: MatchedInstance;
    python: PythonInterpreter;
    validators: ConformetryLanguageValidator[];
  }): InstanceFileResults {
    const [prepared] = this.instanceDiscoveryService.prepareDocuments({
      fileExtensions: this.readClaimedExtensions(args.validators),
      instances: [args.instance],
    });
    const documents = prepared?.documents ?? [];
    const files = this.filesService.checkInstanceFiles({
      instances: [args.instance],
    });
    const languages = args.validators.map((validator) => {
      return this.runnerService.runValidator({
        checkedPaths: [args.instance.instance.path],
        documents,
        python: args.python,
        validator,
      });
    });

    return {
      comparedCount: documents.length,
      fileResults: [
        ...files.fileResults,
        ...languages.flatMap((language) => language.fileResults),
      ],
      instance: args.instance,
      // Existence and content are separate requirements over the same files:
      // a file can be present and still wrong, so neither total subsumes the
      // other and they add.
      totalWeight: languages.reduce((total, language) => {
        return total + language.totalWeight;
      }, files.totalWeight),
    };
  }

  /**
   * Fills each placeholder nothing supplied from the instance itself.
   *
   * One that renders yet captures no text is kept as `missing`.
   */
  private inferPlaceholders(args: {
    instance: MatchedInstance;
    python: PythonInterpreter;
    validators: ConformetryLanguageValidator[];
  }): PlaceholderInference {
    const placeholderValues = Object.entries(
      args.instance.placeholderValues ?? {},
    );

    if (placeholderValues.length === 0) {
      return { instance: args.instance, missing: {} };
    }

    const [prepared] = this.instanceDiscoveryService.prepareDocuments({
      fileExtensions: this.readClaimedExtensions(args.validators),
      instances: [args.instance],
    });
    const captures = this.runnerService.captureDocuments({
      documents: prepared?.documents ?? [],
      python: args.python,
      validators: args.validators,
    });
    const inferred = Object.fromEntries(
      placeholderValues.flatMap(([name, value]) => {
        const captured = captures[value];

        return captured === undefined ? [] : [[name, captured]];
      }),
    );

    return {
      instance: {
        ...args.instance,
        substitutions: { ...args.instance.substitutions, ...inferred },
      },
      missing: Object.fromEntries(
        placeholderValues.filter(([name, value]) => {
          return (
            !Object.hasOwn(inferred, name) &&
            // Mustache reads a dotted name as a path, so its stand-in never renders.
            (name.includes(".") ||
              this.templateDiscoveryService.rendersText({
                substitutions: args.instance.substitutions,
                template: args.instance.template,
                text: value,
              }))
          );
        }),
      ),
    };
  }

  /** Every extension the selected validators claim. */
  private readClaimedExtensions(
    validators: ConformetryLanguageValidator[],
  ): string[] {
    return validators.flatMap((validator) => {
      return [...validator.descriptor.fileExtensions];
    });
  }

  /** Every distinct file extension the matched templates declare. */
  private readTemplateExtensions(instances: MatchedInstance[]): string[] {
    return [
      ...new Set(
        instances.flatMap((instance) => {
          return instance.template.filePaths.map((filePath) => {
            return path.extname(filePath);
          });
        }),
      ),
    ];
  }

  /** Narrows the resolved validators to the names the caller asked for. */
  private selectValidators(args: {
    languageNames: string[] | undefined;
    validators: ConformetryLanguageValidator[];
  }): ConformetryLanguageValidator[] {
    const { languageNames } = args;

    if (languageNames === undefined || languageNames.length === 0) {
      return args.validators;
    }

    this.languagesService.assertLanguagesExist(languageNames);

    return args.validators.filter((validator) => {
      return languageNames.includes(validator.descriptor.name);
    });
  }

  // 🌎 Public Methods

  /**
   * Validates every instance and returns the differences found.
   *
   * Unmatched instances are reported alongside content differences, not skipped.
   */
  public validate(args: RunValidationArguments): RunValidationResult {
    const { matched, unmatched } = this.instanceDiscoveryService.matchInstances(
      {
        instances: args.instances,
        templates: args.templates,
      },
    );
    const validators = this.selectValidators({
      languageNames: args.languageNames,
      validators: this.languagesService.resolveValidators({
        extensions: this.readTemplateExtensions(matched),
      }),
    });
    const python = {
      command: args.python?.command ?? DEFAULT_PYTHON_COMMAND,
      workingDirectory: args.python?.workingDirectory ?? process.cwd(),
    };
    const groups: InstanceFileResults[] = matched.map((instance) => {
      const inference = this.inferPlaceholders({
        instance,
        python,
        validators,
      });

      return this.validationFindingsService.reportMissingPlaceholders({
        group: this.compareInstance({
          instance: inference.instance,
          python,
          validators,
        }),
        missing: inference.missing,
      });
    });
    const scores = this.validationScoringService.scoreInstances({
      groups,
      runThreshold: args.threshold,
    });

    return this.assembleResult({
      groups,
      matched,
      scores,
      templates: args.templates,
      unmatched,
    });
  }
}
