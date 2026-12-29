import path from "node:path";

import { InstanceDiscoveryService } from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { Injectable } from "@nestjs/common";

import { WorkspaceProjectService } from "@codebase/processes";

import { ScopeService } from "../scope/scope.service";

import type {
  FindProjectInstancesArguments,
  ProjectScope,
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
    private readonly configurationService: ConfigurationService,
    private readonly instanceDiscoveryService: InstanceDiscoveryService,
    private readonly scopeService: ScopeService,
    private readonly workspaceProjectService: WorkspaceProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Drops what a project nested inside this one holds, since that one answers for it. */
  private keepOwnInstances(args: {
    instances: Instance[];
    project: ProjectScope;
    workspaceRoot: string;
  }): Instance[] {
    const { project, workspaceRoot } = args;
    const holders = this.workspaceProjectService.findHolders({
      folders: args.instances.map((instance) => {
        return this.readFolder({ instance, workspaceRoot });
      }),
      workspaceRoot,
    });

    return args.instances.filter((instance) => {
      const holder = holders.get(this.readFolder({ instance, workspaceRoot }));
      const relativeHolder = path.posix.relative(
        project.root,
        holder ?? project.root,
      );

      return relativeHolder === "" || relativeHolder.startsWith("..");
    });
  }

  /** Where an instance sits, from the workspace root, as Nx spells a folder. */
  private readFolder(args: {
    instance: Instance;
    workspaceRoot: string;
  }): string {
    const folder = path.relative(
      args.workspaceRoot,
      path.join(args.instance.path, args.instance.name),
    );

    return folder === "" ? "." : folder.replaceAll("\\", "/");
  }

  // 🌎 Public Methods

  /**
   * Expands the instance groups that apply to a project.
   *
   * Globs stay workspace-relative. An instance belongs to the deepest project holding it.
   */
  public async findProjectInstances(
    args: FindProjectInstancesArguments,
  ): Promise<Instance[]> {
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );
    const projectRootPath = path.resolve(args.workspaceRoot, args.project.root);

    const instances = this.instanceDiscoveryService.findGroupInstances({
      cache: args.discoveryCache,
      groups: configuration.generators
        .flatMap((generator) => generator.instances)
        .flatMap((group) => {
          // A tagged group is read inside the project; an untagged one is the
          // workspace glob any host resolves. Both come back as globs.
          return this.scopeService.resolveGroup({
            group,
            project: args.project,
          });
        }),
      rootPath: projectRootPath,
      workingDirectory: args.workspaceRoot,
    });

    return this.keepOwnInstances({ ...args, instances });
  }
}
