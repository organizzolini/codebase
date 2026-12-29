import path from "node:path";

import { InstanceDiscoveryService } from "@conformetry/core";
import { ConfigurationService } from "@conformetry/input";
import { Injectable } from "@nestjs/common";

import { ScopeService } from "../scope/scope.service";

import type { FindProjectInstancesArguments } from "./instances.types";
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
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Expands the instance groups that apply to a project.
   *
   * Globs stay workspace-relative, since rewriting them per project would change what they mean.
   */
  public async findProjectInstances(
    args: FindProjectInstancesArguments,
  ): Promise<Instance[]> {
    const configuration =
      await this.configurationService.loadConformetryConfiguration(
        args.configurationPath,
      );
    const projectRootPath = path.resolve(args.workspaceRoot, args.project.root);

    return this.instanceDiscoveryService.findGroupInstances({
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
  }
}
