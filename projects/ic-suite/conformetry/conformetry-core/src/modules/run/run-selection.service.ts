import {
  ALL_TEMPLATES_SELECTION,
  ConfigurationService,
} from "@conformetry/input";
import { Injectable } from "@nestjs/common";

import { InstanceDiscoveryService } from "../instance-discovery/instance-discovery.service";

import { rejectMissingTemplate, rejectUnknownTemplate } from "./run.constants";

import type { Instance } from "../instance-discovery/instance-discovery.types";
import type {
  DescribeEmptySelectionArguments,
  EmptySelection,
  RejectedRun,
  SelectInstancesArguments,
} from "./run.types";
import type {
  ConformetryConfiguration,
  ConformetryGeneratorDefinition,
  ConformetryInstanceGroup,
} from "@conformetry/interface";

/**
 * Narrows a run to the templates and instances the caller asked for.
 *
 * `--instances` and `--templates` each remove candidates from one side, so a run covers their intersection.
 */
@Injectable()
export class RunSelectionService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly instanceDiscoveryService: InstanceDiscoveryService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Says what was looked for, by whichever filter found nothing. */
  private describeSearch(args: {
    instanceGlobs: string[] | undefined;
    templateNames: string[];
  }): string {
    if (args.templateNames.length > 0) {
      return `No instances belong to ${args.templateNames.join(", ")}`;
    }

    return args.instanceGlobs === undefined
      ? "No instances were found"
      : `No instances match ${args.instanceGlobs.join(", ")}`;
  }

  /**
   * Expands each glob group into instances.
   *
   * Groups keep each glob's substitutions separate, since `type` can differ per glob.
   */
  private findInstances(args: {
    groups: ConformetryInstanceGroup[];
    workingDirectory: string;
  }): Instance[] {
    // Tag-scoped groups are dropped rather than expanded: their globs are read
    // inside each project their tags select, and this host resolves no tags.
    return this.instanceDiscoveryService
      .readWorkspaceGroups(args.groups)
      .flatMap((group) => {
        return this.instanceDiscoveryService.findInstances({
          ...(group.exclude === undefined ? {} : { exclude: group.exclude }),
          // A group may name only labels, which this host has nothing to match
          // them against — it locates instances by glob alone.
          patterns: group.patterns ?? [],
          ...(group.substitutions === undefined
            ? {}
            : { substitutions: group.substitutions }),
          ...(group.threshold === undefined
            ? {}
            : { threshold: group.threshold }),
          workingDirectory: args.workingDirectory,
        });
      });
  }

  /**
   * Offers a picker, or declines where nobody can answer.
   *
   * Declining selects nothing rather than refusing, so the whole workspace still validates.
   */
  private async promptForTemplateNames(
    configuration: ConformetryConfiguration,
  ): Promise<string[] | undefined> {
    if (!this.configurationService.isAtTerminal()) {
      return undefined;
    }

    return this.configurationService.promptForTemplates(
      configuration.generators,
    );
  }

  /**
   * The templates whose every group is tag-scoped, which this host never searched.
   *
   * None where globs replaced the groups of a whole run.
   */
  private readTagScopedNames(args: DescribeEmptySelectionArguments): string[] {
    const searched =
      args.selectedTemplates ??
      (args.instanceGlobs === undefined ? args.configuration : undefined);

    return (searched?.generators ?? [])
      .filter((template) => {
        return (
          template.instances.length > 0 &&
          this.instanceDiscoveryService.readWorkspaceGroups(template.instances)
            .length === 0
        );
      })
      .map((template) => template.name);
  }

  // 🌎 Public Methods

  /**
   * Words a run that found no instance, rather than a clean one.
   *
   * An empty report would look like a pass.
   */
  public describeEmptySelection(
    args: DescribeEmptySelectionArguments,
  ): EmptySelection {
    const templateNames = (args.selectedTemplates?.generators ?? []).map(
      (template) => template.name,
    );
    const tagScopedNames = this.readTagScopedNames(args);

    return {
      kind: "empty",
      message: [
        `${this.describeSearch({ ...args, templateNames })}, so nothing was checked.`,
        ...(tagScopedNames.length === 0
          ? []
          : [
              `${tagScopedNames.join(", ")} locates instances by project tag, which this host cannot resolve. Run validation through @conformetry/nx, or pass --instances with the paths to check.`,
            ]),
        "",
      ].join("\n"),
      tagScopedNames,
      templateNames,
    };
  }

  /**
   * Settles which template to render, or refuses when none was chosen.
   *
   * Prompts only at a terminal: a non-terminal stdin once hung a CI job.
   */
  public async resolveTemplateName(args: {
    configuration: ConformetryConfiguration;
    templateName: string | undefined;
  }): Promise<RejectedRun | string> {
    if (args.templateName !== undefined) {
      return args.templateName;
    }

    const availableNames = args.configuration.generators.map((generator) => {
      return generator.name;
    });

    if (!this.configurationService.isAtTerminal()) {
      return rejectMissingTemplate(availableNames);
    }

    // The loaded definitions are handed over as they are: one already
    // carries the name and description a choice needs, and mapping it here
    // would be a second source the picker could disagree with.
    const chosenName = await this.configurationService.promptForTemplate(
      args.configuration.generators,
    );

    if (chosenName === undefined) {
      return rejectMissingTemplate(availableNames);
    }

    return chosenName;
  }

  /**
   * Intersects the globbed paths with the selected templates' instances.
   *
   * Each flag only removes candidates from its own side, so neither wins.
   */
  public selectInstances(args: SelectInstancesArguments): Instance[] {
    const templateInstances = this.findInstances({
      groups: (args.selectedTemplates ?? args.configuration).generators.flatMap(
        (generator) => generator.instances,
      ),
      workingDirectory: args.workingDirectory,
    });

    if (args.instanceGlobs === undefined) {
      return templateInstances;
    }

    const globbedInstances = this.findInstances({
      groups: [{ patterns: args.instanceGlobs }],
      workingDirectory: args.workingDirectory,
    });

    if (args.selectedTemplates === undefined) {
      return globbedInstances;
    }

    const selectedPaths = new Set(
      templateInstances.map((instance) => instance.path),
    );

    return globbedInstances.filter((instance) => {
      return selectedPaths.has(instance.path);
    });
  }

  /**
   * Narrows the run to the selected templates, or leaves it whole.
   *
   * `undefined` means no narrowing; an unknown name is refused.
   */
  public async selectTemplates(args: {
    configuration: ConformetryConfiguration;
    templateNames: string[] | undefined;
  }): Promise<ConformetryConfiguration | RejectedRun | undefined> {
    const selectedNames =
      args.templateNames ??
      (await this.promptForTemplateNames(args.configuration));

    if (
      selectedNames === undefined ||
      selectedNames.includes(ALL_TEMPLATES_SELECTION)
    ) {
      return undefined;
    }

    const selected: ConformetryGeneratorDefinition[] = [];

    for (const templateName of selectedNames) {
      const definition = args.configuration.generators.find((generator) => {
        return generator.name === templateName;
      });

      if (definition === undefined) {
        return rejectUnknownTemplate({
          availableTemplateNames: args.configuration.generators.map(
            (generator) => {
              return generator.name;
            },
          ),
          templateName,
        });
      }

      selected.push(definition);
    }

    return { ...args.configuration, generators: selected };
  }
}
