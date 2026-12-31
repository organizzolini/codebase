import path from "node:path";

import {
  ProjectConfigurationError,
  ProjectConfigurationFieldNotPermittedError,
  ProjectConfigurationIncompleteError,
  ProjectConfigurationMissingError,
  ProjectConfigurationPathMissingError,
} from "@callidescope/interface";
import { Injectable } from "@nestjs/common";

import {
  PROJECT_CONFIGURATION_NESTED_FIELD_NAMES,
  PROJECT_CONFIGURATION_PERMITTED_FIELD_NAMES,
  PROJECT_CONFIGURATION_PERMITTED_FIELDS,
  PROJECT_CONFIGURATION_REQUIRED_FIELDS,
} from "../../configuration.constants";

import type {
  CallidescopeLimitOverrides,
  HasProjectConfigurationArguments,
  LoadedProjectConfiguration,
  LoadProjectConfigurationsArguments,
  ProjectLimits,
  ProjectLimitsLookup,
  ResolvedCallidescopeReactLimits,
  ResolveProjectLimitsArguments,
} from "../../configuration.types";
import type { ConfigurationFileReader } from "../configuration-file/configuration-file.types";
import type { CallidescopeConfiguration } from "@callidescope/interface";

/**
 * Resolves the configuration file beside each traced project.
 *
 * Its own service, apart from ConfigurationFileService: that one loads the file a run was pointed at, while this asks which projects configure themselves. Every refusal about a project's configuration belongs here.
 */
@Injectable()
export class ProjectConfigurationService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Refuses a project configuration that leaves a field out. Checked against `authored`, since resolution fills every field in.
   */
  private assertComplete(
    loadedConfiguration: LoadedProjectConfiguration,
  ): void {
    const field = this.findMissingField(loadedConfiguration.authored);

    if (field === undefined) {
      return;
    }

    throw new ProjectConfigurationIncompleteError({
      field,
      project: loadedConfiguration.project,
    });
  }

  /**
   * Refuses a project configuration that sets a field only the workspace
   * configuration may set.
   */
  private assertNoForbiddenFields(
    loadedConfiguration: LoadedProjectConfiguration,
  ): void {
    const field = this.findForbiddenField(loadedConfiguration.authored);

    if (field === undefined) {
      return;
    }

    throw new ProjectConfigurationFieldNotPermittedError({
      field,
      permittedFields: PROJECT_CONFIGURATION_PERMITTED_FIELDS,
      project: loadedConfiguration.project,
    });
  }

  /** Resolves a project's call-stack limits and React limits against workspace defaults. */
  private buildProjectLimits(args: {
    overrides: CallidescopeLimitOverrides | undefined;
    projectConfiguration: LoadedProjectConfiguration;
    workspaceReactLimits: ResolvedCallidescopeReactLimits;
  }): ProjectLimits {
    const { limits } = args.projectConfiguration.configuration;

    return {
      maximumCallableBreadth: this.overrideLimit({
        declared: limits.maximumCallableBreadth,
        override: args.overrides?.maximumCallableBreadth,
      }),
      maximumCallableDepth:
        this.overrideLimit({
          declared: limits.maximumCallableDepth,
          override: args.overrides?.maximumCallableDepth,
        }) ?? limits.maximumCallableDepth,
      path: args.projectConfiguration.path,
      ...this.buildReactLimits({
        declared: limits,
        overrides: args.overrides,
        workspace: args.workspaceReactLimits,
      }),
    };
  }

  /**
   * Resolves each React metric independently: project declarations override
   * workspace defaults, and flags override a configured value only.
   */
  private buildReactLimits(args: {
    declared: ResolvedCallidescopeReactLimits;
    overrides: CallidescopeLimitOverrides | undefined;
    workspace: ResolvedCallidescopeReactLimits;
  }): ResolvedCallidescopeReactLimits {
    return {
      maximumComponentBreadth: this.overrideLimit({
        declared: args.declared.maximumComponentBreadth,
        fallback: args.workspace.maximumComponentBreadth,
        override: args.overrides?.maximumComponentBreadth,
      }),
      maximumComponentDepth: this.overrideLimit({
        declared: args.declared.maximumComponentDepth,
        fallback: args.workspace.maximumComponentDepth,
        override: args.overrides?.maximumComponentDepth,
      }),
      maximumDomBreadth: this.overrideLimit({
        declared: args.declared.maximumDomBreadth,
        fallback: args.workspace.maximumDomBreadth,
        override: args.overrides?.maximumDomBreadth,
      }),
      maximumDomDepth: this.overrideLimit({
        declared: args.declared.maximumDomDepth,
        fallback: args.workspace.maximumDomDepth,
        override: args.overrides?.maximumDomDepth,
      }),
    };
  }

  /**
   * Reads the limits the workspace file declares. The path is named only when that file wrote a limit.
   */
  private buildWorkspaceLimits(
    args: ResolveProjectLimitsArguments,
  ): ProjectLimits {
    // Already overridden: the run's own configuration is what the flags were
    // resolved against, so re-applying them here would be the second answer to
    // a number this service exists to give one answer to.
    const limits = args.workspaceConfiguration.limits;

    const authored = args.workspaceAuthoredLimits;
    const wroteALimit =
      authored?.maximumCallableBreadth !== undefined ||
      authored?.maximumCallableDepth !== undefined ||
      this.hasReactLimits(limits);

    return {
      maximumCallableBreadth: limits.maximumCallableBreadth,
      maximumCallableDepth: limits.maximumCallableDepth,
      path: wroteALimit ? args.workspaceConfigurationPath : undefined,
      ...this.buildReactLimits({
        declared: limits,
        overrides: args.limitOverrides,
        workspace: limits,
      }),
    };
  }

  /**
   * Finds the first field a project sets that only the workspace may set. Fails closed: an unclassified field is refused by name.
   */
  private findForbiddenField(
    authored: CallidescopeConfiguration,
  ): string | undefined {
    // Widened before it is walked, because a field name read off a file is a
    // string and the interface has no index signature to read it through.
    const fields: Readonly<Record<string, unknown>> = { ...authored };

    for (const [field, value] of Object.entries(fields)) {
      if (value === undefined) {
        continue;
      }

      const forbidden = PROJECT_CONFIGURATION_NESTED_FIELD_NAMES.has(field)
        ? this.findForbiddenMember({ field, value })
        : this.readForbiddenField(field);

      if (forbidden !== undefined) {
        return forbidden;
      }
    }

    return undefined;
  }

  /**
   * Finds the first member a project sets inside a field classified one member at a time, named as `write.json`.
   */
  private findForbiddenMember(args: {
    field: string;
    value: unknown;
  }): string | undefined {
    if (typeof args.value !== "object" || args.value === null) {
      return args.field;
    }

    // Widened the same way the field walk above is, and for the same reason: a
    // member name read off a file is a string, and `Object.entries` over a bare
    // `object` hands back values nothing has typed.
    const members: Readonly<Record<string, unknown>> = { ...args.value };

    for (const [member, memberValue] of Object.entries(members)) {
      const name = `${args.field}.${member}`;

      if (
        memberValue !== undefined &&
        !PROJECT_CONFIGURATION_PERMITTED_FIELD_NAMES.has(name)
      ) {
        return name;
      }
    }

    return undefined;
  }

  /**
   * Finds the first field a project's configuration leaves out. Presence is checked, not value, so `undefined` counts as set.
   */
  private findMissingField(
    authored: CallidescopeConfiguration,
  ): string | undefined {
    // Widened before it is walked, because the required names are strings and
    // the interface has no index signature to read them through.
    const fields: Readonly<Record<string, unknown>> = { ...authored };

    for (const [field, members] of Object.entries(
      PROJECT_CONFIGURATION_REQUIRED_FIELDS,
    )) {
      if (!(field in fields)) {
        return field;
      }

      const value = fields[field];

      if (members.length === 0) {
        continue;
      }

      if (typeof value !== "object" || value === null) {
        return field;
      }

      const missing = members.find((member) => !(member in value));

      if (missing !== undefined) {
        return `${field}.${missing}`;
      }
    }

    return undefined;
  }

  /** Whether any resolved React metric has a configured limit. */
  private hasReactLimits(limits: ResolvedCallidescopeReactLimits): boolean {
    return (
      limits.maximumComponentBreadth !== undefined ||
      limits.maximumComponentDepth !== undefined ||
      limits.maximumDomBreadth !== undefined ||
      limits.maximumDomDepth !== undefined
    );
  }

  /**
   * Reads one project's configuration file. Rethrows any failure naming the project, since a bare parse error does not say which to fix.
   */
  private async loadProjectConfiguration(args: {
    configurationPath: string;
    project: string;
    reader: ConfigurationFileReader;
  }): Promise<LoadedProjectConfiguration> {
    try {
      const loaded = await args.reader.loadConfigurationFile({
        configurationPath: args.configurationPath,
      });

      return {
        authored: loaded.authored,
        configuration: loaded.configuration,
        // The path the loader settled on, never the one it was handed: a named
        // path is resolved before it is read, and the file that was read is the
        // one every later rule has to be talking about.
        path: loaded.path,
        project: args.project,
      };
    } catch (error) {
      throw new ProjectConfigurationError({
        cause: error,
        configurationPath: args.configurationPath,
        project: args.project,
      });
    }
  }

  /** The file a project's configuration is read from, whether or not it exists. */
  private locateProjectConfiguration(
    args: HasProjectConfigurationArguments & {
      projectConfigurationPath: string;
    },
    reader: ConfigurationFileReader,
  ): string {
    const { projectConfigurationRoot: replacement } = args;
    const locate = (root: string): string =>
      path.resolve(root, args.project, args.projectConfigurationPath);

    return replacement !== undefined &&
      reader.configurationFileExists(locate(replacement))
      ? locate(replacement)
      : locate(args.workspaceRoot);
  }

  /**
   * Applies one command-line limit override to one project's declared limit. A flag overrides a declared limit but never supplies one.
   */
  private overrideLimit(args: {
    declared: number | undefined;
    fallback?: number | undefined;
    override: number | undefined;
  }): number | undefined {
    const declared = args.declared ?? args.fallback;

    return declared === undefined ? undefined : (args.override ?? declared);
  }

  /** The name of a whole field a project may not set, or nothing when it may. */
  private readForbiddenField(field: string): string | undefined {
    return PROJECT_CONFIGURATION_PERMITTED_FIELD_NAMES.has(field)
      ? undefined
      : field;
  }

  // 🌎 Public Methods

  /**
   * Whether a project has a configuration file of its own, which the file a run was pointed at is not.
   */
  public hasProjectConfiguration(
    args: HasProjectConfigurationArguments,
    reader: ConfigurationFileReader,
  ): boolean {
    const { projectConfigurationPath } = args;

    if (projectConfigurationPath === undefined) {
      return false;
    }

    const configurationPath = this.locateProjectConfiguration(
      { ...args, projectConfigurationPath },
      reader,
    );

    return (
      configurationPath !==
        path.resolve(args.workspaceRoot, args.workspaceConfigurationPath) &&
      reader.configurationFileExists(configurationPath)
    );
  }

  /**
   * Loads each traced project's own file, which must exist and be complete. The run's own file is skipped.
   */
  public async loadProjectConfigurations(
    args: LoadProjectConfigurationsArguments,
    reader: ConfigurationFileReader,
  ): Promise<LoadedProjectConfiguration[]> {
    const workspaceConfigurationPath = path.resolve(
      args.workspaceRoot,
      args.workspaceConfigurationPath,
    );
    const { projectConfigurationPath } = args;

    if (projectConfigurationPath === undefined) {
      throw new ProjectConfigurationPathMissingError(
        workspaceConfigurationPath,
      );
    }

    const loaded: LoadedProjectConfiguration[] = [];

    for (const project of args.projects) {
      const configurationPath = this.locateProjectConfiguration(
        { ...args, project, projectConfigurationPath },
        reader,
      );

      if (configurationPath === workspaceConfigurationPath) {
        continue;
      }

      if (!reader.configurationFileExists(configurationPath)) {
        throw new ProjectConfigurationMissingError({
          filePath: configurationPath,
          project,
        });
      }

      const projectConfiguration = await this.loadProjectConfiguration({
        configurationPath,
        project,
        reader,
      });
      this.assertNoForbiddenFields(projectConfiguration);
      this.assertComplete(projectConfiguration);
      loaded.push(projectConfiguration);
    }

    return loaded;
  }

  /**
   * Resolves each traced project's depth and breadth limits. One resolver, so a gate and a listing cannot disagree.
   */
  public resolveLimits(
    args: ResolveProjectLimitsArguments,
  ): ProjectLimitsLookup {
    const workspace = this.buildWorkspaceLimits(args);
    const limitsByProject = new Map(
      args.projectConfigurations.map((projectConfiguration) => [
        projectConfiguration.project,
        this.buildProjectLimits({
          overrides: args.limitOverrides,
          projectConfiguration,
          workspaceReactLimits: workspace,
        }),
      ]),
    );

    return {
      byProject: new Map(
        args.projects.map((project) => [
          project,
          limitsByProject.get(project) ?? workspace,
        ]),
      ),
      workspace,
    };
  }
}
