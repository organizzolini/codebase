import path from "node:path";

import { Injectable } from "@nestjs/common";

import { TemplateDiscoveryService } from "../template-discovery/template-discovery.service";

import { InstanceDiscoveryLocatingService } from "./modules/instance-discovery-locating/instance-discovery-locating.service";
import { InstanceDiscoveryMatchingService } from "./modules/instance-discovery-matching/instance-discovery-matching.service";
import { InstanceGroupService } from "./modules/instance-group/instance-group.service";

import type { TemplateDefinition } from "../template-discovery/template-discovery.types.js";
import type {
  FindGroupInstancesArguments,
  FindInstancesArguments,
  Instance,
  InstanceFile,
  MatchedInstance,
  PreparedInstanceDocuments,
  PrepareDocumentsArguments,
  ResolvedInstances,
  ResolveInventoryArguments,
} from "./instance-discovery.types.js";
import type {
  ConformetryInstanceGroup,
  InventoriedInstance,
  InventoriedPairing,
  InventoriedTemplate,
} from "@conformetry/interface";

/**
 * Finds the generated code a workspace holds, and what explains it.
 *
 * The workspace-facing half of discovery. Template discovery reads the
 * templates root; this reads the rendered tree, and every answer is
 * instance-shaped.
 */
@Injectable()
export class InstanceDiscoveryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly instanceDiscoveryLocatingService: InstanceDiscoveryLocatingService,
    private readonly instanceDiscoveryMatchingService: InstanceDiscoveryMatchingService,
    private readonly instanceGroupService: InstanceGroupService,
    private readonly templateDiscoveryService: TemplateDiscoveryService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The globs an inventory expands.
   *
   * One expansion covers all groups, so an instance two groups locate is listed once.
   */
  private readInventoryGlobs(
    args: ResolveInventoryArguments,
  ): FindInstancesArguments {
    if (args.instancePatterns !== undefined) {
      return {
        patterns: args.instancePatterns,
        workingDirectory: args.workingDirectory,
      };
    }

    const groups = args.configuration.generators.flatMap((generator) => {
      return this.readWorkspaceGroups(generator.instances);
    });

    return {
      exclude: groups.flatMap((group) => group.exclude ?? []),
      patterns: groups.flatMap((group) => group.patterns ?? []),
      workingDirectory: args.workingDirectory,
    };
  }

  /** Weighs one instance against every template, best fit first. */
  private weighInstance(args: {
    instance: Instance;
    templates: TemplateDefinition[];
  }): { instance: Instance; pairings: InventoriedPairing[] } {
    const pairings = this.instanceDiscoveryMatchingService
      .matchTemplates({
        instance: args.instance,
        substitutions: this.instanceDiscoveryMatchingService.buildSubstitutions(
          args.instance,
        ),
        templates: args.templates,
      })
      .map((match): InventoriedPairing => {
        return {
          matchedFileCount: match.matchedFileCount,
          matchRatio: match.matchRatio,
          name: match.template.name,
          templateFileCount: match.template.filePaths.length,
        };
      });

    return { instance: args.instance, pairings };
  }

  // 🌎 Public Methods

  /** Builds the substitutions an instance's template is rendered with. */
  public buildSubstitutions(
    instance: Instance,
  ): ReturnType<InstanceDiscoveryMatchingService["buildSubstitutions"]> {
    return this.instanceDiscoveryMatchingService.buildSubstitutions(instance);
  }

  /**
   * Finds the instances' files that any template describes, once each.
   *
   * A validation reads no others.
   */
  public findDescribedFiles(args: {
    instances: readonly Instance[];
    templates: readonly TemplateDefinition[];
  }): string[] {
    const tree = this.templateDiscoveryService.buildTemplateTree(
      args.templates,
    );

    return [
      ...new Set(
        args.instances.flatMap((instance) =>
          this.templateDiscoveryService.findDescribedFiles({
            instancePath: instance.path,
            substitutions: this.buildSubstitutions(instance),
            tree,
          }),
        ),
      ),
    ];
  }

  /** Expands instance groups into the instances inside one folder. */
  public findGroupInstances(args: FindGroupInstancesArguments): Instance[] {
    return this.instanceDiscoveryLocatingService.findGroupInstances(args);
  }

  /** Expands instance globs into the instances that exist. */
  public findInstances(args: FindInstancesArguments): Instance[] {
    return this.instanceDiscoveryLocatingService.findInstances(args);
  }

  /** Resolves every instance to the template, or templates, that explain it. */
  public matchInstances(args: {
    instances: Instance[];
    templates: TemplateDefinition[];
  }): ResolvedInstances {
    return this.instanceDiscoveryMatchingService.matchInstances(args);
  }

  /** Ranks every template that shares a file with one instance, best first. */
  public matchTemplates(
    args: Parameters<InstanceDiscoveryMatchingService["matchTemplates"]>[0],
  ): ReturnType<InstanceDiscoveryMatchingService["matchTemplates"]> {
    return this.instanceDiscoveryMatchingService.matchTemplates(args);
  }

  /**
   * Prepares the rendered template and instance document pairs for each matched
   * instance, restricted to the extensions the caller's languages claim.
   */
  public prepareDocuments(
    args: PrepareDocumentsArguments,
  ): PreparedInstanceDocuments[] {
    const extensions = new Set(args.fileExtensions);

    return args.instances.map((instance) => {
      return {
        documents: instance.template.filePaths
          .filter((templateFilePath) => {
            return extensions.has(path.extname(templateFilePath));
          })
          .map((templateFilePath) => {
            return this.templateDiscoveryService.prepareDocument({
              instancePath: instance.instance.path,
              substitutions: instance.substitutions,
              templateDirectoryPath: instance.template.directoryPath,
              templateFilePath,
            });
          })
          .filter((document) => document !== undefined),
        instance,
      };
    });
  }

  /**
   * Keeps the groups this host can locate: those without `tags`.
   *
   * Tagged groups need a project graph, which this host lacks.
   */
  public readWorkspaceGroups(
    groups: readonly ConformetryInstanceGroup[],
  ): ConformetryInstanceGroup[] {
    return groups.filter((group) => {
      return !this.instanceGroupService.isProjectScoped(group);
    });
  }

  /** Lists every file a matched instance's template requires it to have. */
  public resolveInstanceFiles(instances: MatchedInstance[]): InstanceFile[] {
    return instances.flatMap((instance) => {
      return instance.template.filePaths.map((templateFilePath) => {
        return {
          instance,
          instanceFilePath:
            this.templateDiscoveryService.resolveInstanceFilePath({
              instancePath: instance.instance.path,
              substitutions: instance.substitutions,
              templateDirectoryPath: instance.template.directoryPath,
              templateFilePath,
            }),
          templateFilePath,
        };
      });
    });
  }

  /** The folder an instance's files are in: its own, or for a file instance the one around it. */
  public resolveInstanceFolder(instance: Instance): string {
    return this.instanceDiscoveryLocatingService.resolveInstanceFolder(
      instance,
    );
  }

  /**
   * Lists every instance found, paired with the templates that explain it.
   *
   * `templateNames` narrows the pairing, dropping unexplained instances.
   */
  public resolveInventoriedInstances(
    args: ResolveInventoryArguments,
  ): InventoriedInstance[] {
    const { templates, weighed } = this.takeInventory(args);
    const wanted = new Set(
      args.templateNames ?? templates.map((template) => template.name),
    );

    return weighed
      .map(({ instance, pairings }) => {
        return {
          path: path.join(instance.path, instance.name),
          templates: pairings.filter((pairing) => wanted.has(pairing.name)),
        };
      })
      .filter((instance) => instance.templates.length > 0);
  }

  /**
   * Lists every template declared, paired with the instances it explains.
   *
   * `instancePatterns` narrows which instances count.
   */
  public resolveInventoriedTemplates(
    args: ResolveInventoryArguments,
  ): InventoriedTemplate[] {
    const { weighed } = this.takeInventory(args);
    const filtering = args.instancePatterns !== undefined;

    return args.configuration.generators
      .filter(
        (generator) =>
          args.templateNames === undefined ||
          args.templateNames.includes(generator.name),
      )
      .map((generator) => {
        const instances = weighed.flatMap(({ instance, pairings }) => {
          const pairing = pairings.find(
            (entry) => entry.name === generator.name,
          );

          return pairing === undefined
            ? []
            : [
                {
                  ...pairing,
                  name: path.join(instance.path, instance.name),
                },
              ];
        });

        return {
          description: generator.description ?? "",
          instances,
          name: generator.name,
          templatePath: generator.templatePath,
        };
      })
      .filter((template) => !filtering || template.instances.length > 0);
  }

  /** Weighs every instance the globs find against every declared template. */
  public takeInventory(args: ResolveInventoryArguments): {
    templates: TemplateDefinition[];
    weighed: { instance: Instance; pairings: InventoriedPairing[] }[];
  } {
    const templates = this.templateDiscoveryService.collectTemplates({
      configuration: args.configuration,
      workingDirectory: args.workingDirectory,
    });
    const instances = this.findInstances(this.readInventoryGlobs(args));

    return {
      templates,
      weighed: instances.map((instance) =>
        this.weighInstance({ instance, templates }),
      ),
    };
  }
}
