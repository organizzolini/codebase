import { Injectable } from "@nestjs/common";

import { OptionsService } from "../options/options.service";
import { PluginService } from "../plugin/plugin.service";

import type {
  ExecutorScopeOptions,
  ResolvedTraceScope,
} from "../plugin/plugin.types";
import type { ExecutorContext } from "@nx/devkit";

/** Decides which projects one executor invocation covers. */
@Injectable()
export class ScopeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly optionsService: OptionsService,
    private readonly pluginService: PluginService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Resolves what one executor invocation covers, throwing on anything the workspace does not have,
   * so Nx fails the task.
   */
  public async resolveScope(args: {
    context: ExecutorContext;
    /** Names the target in a refusal, so the message says which one refused. */
    label: string;
    options: ExecutorScopeOptions;
  }): Promise<ResolvedTraceScope> {
    const projectNames = this.optionsService.readStringList(
      args.options.projects,
    );
    const tags = this.optionsService.readStringList(args.options.tags);

    if (projectNames.length === 0 && tags.length === 0) {
      if (args.context.projectName === undefined) {
        throw new Error(
          `The callidescope ${args.label} executor must be run against a project, or given \`projects\` or \`tags\`.`,
        );
      }

      projectNames.push(args.context.projectName);
    }

    const scope = await this.pluginService.resolveTraceScope({
      projectNames,
      tags,
      withDependencies: args.options.withDependencies !== false,
    });

    // A name or tag that resolved to nothing fails the task rather than
    // narrowing it: a report of what a run did cover cannot show what it did
    // not, so a silently smaller run would pass while measuring less.
    if (scope.unknownNames.length > 0 || scope.unmatchedTags.length > 0) {
      throw new Error(this.pluginService.describeRefusedScope(scope));
    }

    return scope;
  }
}
