import path from "node:path";

import { InstanceDiscoveryService } from "@conformetry/core";
import { Injectable } from "@nestjs/common";

import { WorkspaceProjectService } from "@codebase/processes";

import { ScopeService } from "../scope/scope.service";

import type {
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
        this.instanceDiscoveryService.readFolder(args.instance),
      )
      .replaceAll("\\", "/");
    const [deepest] = args.projectRoots
      .map((root) => ({ below: path.posix.relative(root, folder), root }))
      .filter(({ below }) => below !== ".." && !below.startsWith("../"))
      .toSorted((left, right) => left.below.length - right.below.length);

    return deepest?.root;
  }

  // 🌎 Public Methods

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

  /** The instances no project holds, which no target can validate, by workspace path. */
  public findUncheckedInstances(
    args: FindUncheckedInstancesArguments,
  ): string[] {
    const { configuration, workspaceRoot } = args;
    const projectRoots =
      args.projectRoots ??
      this.workspaceProjectService.listProjects(workspaceRoot);

    return this.instanceDiscoveryService
      .findGroupInstances({
        cache: args.discoveryCache,
        // A tagged group is read inside a project alone.
        groups: this.instanceDiscoveryService.readWorkspaceGroups(
          configuration.generators.flatMap((generator) => generator.instances),
        ),
        // A glob may reach outside the workspace.
        rootPath: path.parse(workspaceRoot).root,
        workingDirectory: workspaceRoot,
      })
      .filter((instance) => {
        return (
          this.findHolder({ instance, projectRoots, workspaceRoot }) ===
          undefined
        );
      })
      .map((instance) =>
        path.relative(workspaceRoot, path.join(instance.path, instance.name)),
      );
  }
}
