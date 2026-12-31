import path from "node:path";

import { InstanceDiscoveryService } from "@conformetry/core";
import { Injectable } from "@nestjs/common";

import { WorkspaceProjectService } from "@codebase/processes";

import { ScopeService } from "../scope/scope.service";

import type {
  FindInstancesByProjectArguments,
  FindProjectInstancesArguments,
  FindUncheckedInstancesArguments,
} from "./instances.types";
import type { Instance } from "@conformetry/core";

/**
 * Turns Nx project knowledge into the instances conformetry validates.
 *
 * Generic packages take plain paths, so the Nx-shaped mapping of paths and groups to projects lives here.
 */
@Injectable()
export class InstancesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly instanceDiscoveryService: InstanceDiscoveryService,
    private readonly scopeService: ScopeService,
    private readonly workspaceProjectService: WorkspaceProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The deepest project whose folder holds an instance, if any does. */
  private findHolder(args: {
    instance: Instance;
    projectRoots: readonly string[];
    workspaceRoot: string;
  }): string | undefined {
    const folder = path
      .relative(
        args.workspaceRoot,
        this.instanceDiscoveryService.resolveInstanceFolder(args.instance),
      )
      .replaceAll("\\", "/");
    const [deepest] = args.projectRoots
      .map((root) => ({ below: path.posix.relative(root, folder), root }))
      .filter(({ below }) => below !== ".." && !below.startsWith("../"))
      .toSorted((left, right) => left.below.length - right.below.length);

    return deepest?.root;
  }

  /** The instances no project holds. */
  private findOrphanInstances({
    configuration,
    discoveryCache,
    projectRoots,
    workspaceRoot,
  }: Omit<FindUncheckedInstancesArguments, "excludedProjects">): Instance[] {
    return this.instanceDiscoveryService
      .findGroupInstances({
        cache: discoveryCache,
        // A tagged group is read inside a project alone.
        groups: this.instanceDiscoveryService.readWorkspaceGroups(
          configuration.generators.flatMap((generator) => generator.instances),
        ),
        // A glob may reach outside the workspace.
        rootPath: path.parse(workspaceRoot).root,
        workingDirectory: workspaceRoot,
      })
      .filter(
        (instance) =>
          this.findHolder({ instance, projectRoots, workspaceRoot }) ===
          undefined,
      );
  }

  // 🌎 Public Methods

  /** The instances of each project that has any, by the project's folder. */
  public findInstancesByProject({
    projects,
    ...search
  }: FindInstancesByProjectArguments): Map<string, Instance[]> {
    const found = new Map<string, Instance[]>();

    for (const project of projects) {
      const instances = this.findProjectInstances({ ...search, project });

      if (instances.length > 0) found.set(project.root, instances);
    }

    return found;
  }

  /**
   * Expands the instance groups that apply to a project.
   *
   * Globs stay workspace-relative. An instance belongs to the deepest project holding it.
   */
  public findProjectInstances(args: FindProjectInstancesArguments): Instance[] {
    const { configuration, project, workspaceRoot } = args;
    const projectRoots = [
      // Another plugin may have declared this one.
      project.root,
      ...(args.projectRoots ??
        this.workspaceProjectService.listProjects(workspaceRoot)),
    ];

    return this.instanceDiscoveryService
      .findGroupInstances({
        cache: args.discoveryCache,
        groups: configuration.generators
          .flatMap((generator) => generator.instances)
          .flatMap((group) => {
            // A tagged group is read inside the project; an untagged one is the
            // workspace glob any host resolves. Both come back as globs.
            return this.scopeService.resolveGroup({ group, project });
          }),
        rootPath: path.resolve(workspaceRoot, project.root),
        workingDirectory: workspaceRoot,
      })
      .filter((instance) => {
        return (
          this.findHolder({ instance, projectRoots, workspaceRoot }) ===
          project.root
        );
      });
  }

  /** The instances no target checks, by workspace path: those of no project, then those of a project left out. */
  public findUncheckedInstances(
    args: FindUncheckedInstancesArguments,
  ): string[] {
    const { excludedProjects, ...search } = args;

    return [
      ...this.findOrphanInstances(search),
      ...excludedProjects.flatMap((project) =>
        this.findProjectInstances({ ...search, project }),
      ),
    ].map((instance) =>
      path.relative(
        args.workspaceRoot,
        path.join(instance.path, instance.name),
      ),
    );
  }
}
