import path from "node:path";

import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { LoggerService } from "@codebase/observability";

import { CallableAddressService } from "../../../callables/modules/callable-address/callable-address.service";

import {
  BOOTSTRAP_FILE_SUFFIX,
  BOOTSTRAP_FUNCTION_NAMES,
  COMMAND_RUNNER_METHOD_NAME,
  LIFECYCLE_METHOD_NAMES,
} from "./entries.constants";
import { PackageExportsService } from "./modules/package-exports/package-exports.service";

import type { DiscoveredCallable } from "../../../callables/callables.types";
import type { CallableAddressResolution } from "../../../callables/modules/callable-address/callable-address.types";
import type {
  ClassificationPassArguments,
  EntryPoint,
  EntryPointCollection,
  EntryPointPassArguments,
  ProjectEntryRules,
  ResolveEntriesArguments,
  UnresolvedEntryPointAddress,
} from "./entries.types";
import type { ResolvedCallidescopeEntryPoints } from "@callidescope/input";
import type { CallableId, EntryPointKind } from "@callidescope/interface";

/**
 * Decides which callables are the roots of a call stack.
 *
 * Most roots are called by a framework or another package, so they are named:
 * by configuration, by address, or by `exports`.
 *
 * Orphan promotion catches misses: anything with no caller becomes a root.
 */
@Injectable()
export class EntriesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callableAddressService: CallableAddressService,
    private readonly logger: LoggerService,
    private readonly packageExportsService: PackageExportsService,
  ) {
    this.logger.setContext(EntriesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Classifies a callable's declaration, or leaves it unrooted. */
  private classify(args: {
    callable: DiscoveredCallable;
    exportedIds: ReadonlySet<CallableId>;
    rules: ProjectEntryRules;
  }): EntryPointKind | undefined {
    const { declaration, node } = args.callable;

    if (
      this.hasConfiguredDecorator({
        decorators: args.rules.decorators,
        node: declaration,
      })
    ) {
      return "decorated-method";
    }

    if (LIFECYCLE_METHOD_NAMES.has(node.memberName)) {
      return "lifecycle";
    }

    if (this.isCommandRunnerMethod({ ...args, declaration })) {
      return "decorated-method";
    }

    if (this.isBootstrapFunction(node.location.filePath, node.memberName)) {
      return "module-bootstrap";
    }

    return args.rules.includeExports && args.exportedIds.has(node.id)
      ? "exported"
      : undefined;
  }

  /** Roots every callable one of the entry-point rules recognizes. */
  private classifyEveryCallable(args: ClassificationPassArguments): void {
    const exportedIds = this.packageExportsService.collect(
      args.resolveArguments,
    );

    for (const callable of args.resolveArguments.callablesById.values()) {
      const kind = this.classify({
        callable,
        exportedIds,
        rules: this.readRules(args, callable),
      });

      if (kind !== undefined) {
        args.entryPoints.push({ callableId: callable.node.id, kind });
        args.claimed.add(callable.node.id);
      }
    }
  }

  /** True when a node carries one of the configured framework decorators. */
  private hasConfiguredDecorator(args: {
    decorators: ReadonlySet<string>;
    node: ts.Node;
  }): boolean {
    return this.readDecoratorNames(args.node).some((name) =>
      args.decorators.has(name),
    );
  }

  /** True when a function is a module's own runtime entry point. */
  private isBootstrapFunction(filePath: string, memberName: string): boolean {
    return (
      filePath.endsWith(BOOTSTRAP_FILE_SUFFIX) &&
      BOOTSTRAP_FUNCTION_NAMES.has(memberName)
    );
  }

  /** True when a method is the entry point of a decorated command class. */
  private isCommandRunnerMethod(args: {
    callable: DiscoveredCallable;
    declaration: ts.Node;
    rules: ProjectEntryRules;
  }): boolean {
    if (args.callable.node.memberName !== COMMAND_RUNNER_METHOD_NAME) {
      return false;
    }

    const owner = ts.findAncestor(args.declaration, ts.isClassDeclaration);

    return (
      owner !== undefined &&
      this.hasConfiguredDecorator({
        decorators: args.rules.decorators,
        node: owner,
      })
    );
  }

  /**
   * Every configuration a run resolves addresses for, paired with its project.
   * The workspace one is listed once, under `undefined`.
   */
  private listDeclaringConfigurations(
    args: ResolveEntriesArguments,
  ): [string | undefined, ResolvedCallidescopeEntryPoints][] {
    return [[undefined, args.entryPoints], ...args.entryPointsByProject];
  }

  /** Roots whatever nothing claimed, and nothing in its own project calls. */
  private promoteOrphans(args: ClassificationPassArguments): void {
    const { callablesById, graph } = args.resolveArguments;

    for (const callable of callablesById.values()) {
      const { id, projectName } = callable.node;
      // Another project's call would make this depend on what is measured.
      const isCalled = (graph.callerIdsByCallee.get(id) ?? []).some(
        (callerId) =>
          callablesById.get(callerId)?.node.projectName === projectName,
      );

      if (
        !args.claimed.has(id) &&
        !isCalled &&
        this.readRules(args, callable).includeOrphans
      ) {
        args.entryPoints.push({ callableId: id, kind: "orphan-root" });
        args.claimed.add(id);
      }
    }
  }

  /** Reads the names of the decorators applied to a node. */
  private readDecoratorNames(node: ts.Node): string[] {
    if (!ts.canHaveDecorators(node)) {
      return [];
    }

    return (ts.getDecorators(node) ?? []).map((decorator) => {
      const { expression } = decorator;
      const callee = ts.isCallExpression(expression)
        ? expression.expression
        : expression;

      return ts.isIdentifier(callee) ? callee.text : "";
    });
  }

  /**
   * The rules the project owning a callable is judged by. Positional, not an
   * options object, since it runs once per callable.
   */
  private readRules(
    args: ClassificationPassArguments,
    callable: DiscoveredCallable,
  ): ProjectEntryRules {
    return (
      args.rulesByProject.get(callable.node.projectName) ?? args.defaultRules
    );
  }

  /** The same address with its file renamed, or nothing when it was not. */
  private renameAddress(
    address: string,
    renames: ReadonlyMap<string, string> | undefined,
  ): string | undefined {
    const separator = address.indexOf("#");
    const renamed = renames?.get(
      path.posix.normalize(address.slice(0, separator)),
    );

    return renamed === undefined
      ? undefined
      : `${renamed}${address.slice(separator)}`;
  }

  /**
   * Resolves an address among its declaring project's callables, refusing one
   * that names another project's.
   */
  private resolveAddress(
    args: EntryPointPassArguments & {
      address: string;
      projectName: string | undefined;
    },
  ): CallableAddressResolution {
    const { callablesById, workspaceRoot } = args.resolveArguments;
    const { address, projectName } = args;
    const resolveIn = (
      candidates: typeof callablesById,
    ): CallableAddressResolution =>
      this.callableAddressService.resolve({
        address,
        callablesById: candidates,
        workspaceRoot,
      });

    if (projectName === undefined) {
      return resolveIn(callablesById);
    }

    const own = resolveIn(
      new Map(
        [...callablesById].filter(
          ([, callable]) => callable.node.projectName === projectName,
        ),
      ),
    );

    if (own.kind !== "not-found") {
      return own;
    }

    const elsewhere = resolveIn(callablesById);

    return elsewhere.kind === "resolved"
      ? {
          kind: "invalid",
          reason: `"${address}" names a callable of ${String(callablesById.get(elsewhere.id)?.node.projectName)}. A project's addresses may only name its own callables, so declare it in that project's configuration.`,
        }
      : own;
  }

  /**
   * Roots one declared address, or reports why it named no single callable.
   * Roots are deduplicated by callable, never by the address text.
   */
  private rootDeclaredAddress(
    args: EntryPointPassArguments & {
      address: string;
      projectName: string | undefined;
    },
  ): undefined | UnresolvedEntryPointAddress {
    let resolution = this.resolveAddress(args);
    const renamed = this.renameAddress(
      args.address,
      args.resolveArguments.addressRenames,
    );

    if (resolution.kind === "not-found" && renamed !== undefined) {
      // The file may have moved from another project's folder.
      resolution = this.resolveAddress({
        ...args,
        address: renamed,
        projectName: undefined,
      });
    }

    if (resolution.kind !== "resolved") {
      return {
        address: args.address,
        projectName: args.projectName,
        resolution,
      };
    }

    args.addressCallableIds.add(resolution.id);

    if (!args.claimed.has(resolution.id)) {
      args.entryPoints.push({ callableId: resolution.id, kind: "declared" });
      args.claimed.add(resolution.id);
    }

    return undefined;
  }

  /** Roots every declared address, collecting the ones that resolved to nothing. */
  private rootDeclaredAddresses(
    args: EntryPointPassArguments,
  ): UnresolvedEntryPointAddress[] {
    const unresolvedAddresses: UnresolvedEntryPointAddress[] = [];

    for (const [projectName, entryPoints] of this.listDeclaringConfigurations(
      args.resolveArguments,
    )) {
      for (const address of entryPoints.addresses) {
        const unresolved = this.rootDeclaredAddress({
          address,
          projectName,
          ...args,
        });

        if (unresolved !== undefined) {
          unresolvedAddresses.push(unresolved);
        }
      }
    }

    return unresolvedAddresses;
  }

  /** Reads one configuration's entry-point rules into what classification needs. */
  private toRules(
    entryPoints: ResolvedCallidescopeEntryPoints,
  ): ProjectEntryRules {
    return {
      decorators: new Set(entryPoints.decorators),
      includeExports: entryPoints.includeExports,
      includeOrphans: entryPoints.includeOrphans,
    };
  }

  // 🌎 Public Methods

  /**
   * Resolves every root a run measures depth from, in three passes: rules, then
   * declared addresses, then orphan promotion.
   */
  public resolve(args: ResolveEntriesArguments): EntryPointCollection {
    const entryPoints: EntryPoint[] = [];
    const claimed = new Set<CallableId>();
    const addressCallableIds = new Set<CallableId>();
    const pass = {
      addressCallableIds,
      claimed,
      entryPoints,
      resolveArguments: args,
    };
    const classification = {
      ...pass,
      defaultRules: this.toRules(args.entryPoints),
      rulesByProject: new Map(
        [...args.entryPointsByProject].map(([projectName, rules]) => [
          projectName,
          this.toRules(rules),
        ]),
      ),
    };

    this.classifyEveryCallable(classification);

    const unresolvedAddresses = this.rootDeclaredAddresses(pass);

    this.promoteOrphans(classification);

    this.logger.info("🔬 Resolved entry points", undefined, {
      total: entryPoints.length,
    });

    return {
      addressCallableIds: [...addressCallableIds],
      entryPoints,
      unresolvedAddresses,
    };
  }
}
