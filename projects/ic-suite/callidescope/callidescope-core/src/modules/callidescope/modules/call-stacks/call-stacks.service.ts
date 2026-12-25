import { Injectable } from "@nestjs/common";
import ts from "typescript";

import { CallableIdentityService } from "../../../callables/callable-identity.service";
import { CallablePathsService } from "../../../graph/modules/callable-depth/modules/callable-paths/callable-paths.service";

import type { DiscoveredCallable } from "../../../callables/callables.types";
import type {
  MeasuredCallable,
  MeasuredCallStacks,
  ReadCallStacksArguments,
} from "./call-stacks.types";
import type { CallableId } from "@callidescope/interface";

/**
 * Reads a run's graph into named callables and their deepest paths.
 *
 * An unnamed callback never gets a row: what it calls counts towards the named
 * callable holding it.
 */
@Injectable()
export class CallStacksService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callableIdentityService: CallableIdentityService,
    private readonly callablePathsService: CallablePathsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The nearest named callable holding one, if any does. */
  private findHolder(
    callable: DiscoveredCallable,
    named: ReadonlyMap<object, CallableId>,
  ): CallableId | undefined {
    let node = callable.declaration.parent;

    while (!ts.isSourceFile(node) && !named.has(node)) {
      node = node.parent;
    }

    return named.get(node);
  }

  /** Whether an unnamed callable is part of the named one. */
  private isInside(
    id: CallableId,
    holder: CallableId,
    holders: ReadonlyMap<CallableId, CallableId>,
  ): boolean {
    return id !== holder && holders.get(id) === holder;
  }

  /** The distinct callees of each named callable and the unnamed ones inside it. */
  private listCallees(
    args: ReadCallStacksArguments,
    named: ReadonlyMap<object, CallableId>,
  ): Map<CallableId, Set<CallableId>> {
    const callees = new Map<CallableId, Set<CallableId>>(
      [...named.values()].map((id) => [id, new Set()]),
    );
    const holders = new Map<CallableId, CallableId>();

    for (const [id, callable] of args.callablesById) {
      const holder = callees.has(id) ? id : this.findHolder(callable, named);

      if (holder !== undefined) {
        holders.set(id, holder);
      }
    }

    for (const [id, holder] of holders) {
      for (const calleeId of args.graph.calleeIdsByCaller.get(id) ?? []) {
        // A holder's own callbacks are part of it rather than callees, as is itself.
        if (calleeId !== holder && !this.isInside(calleeId, holder, holders)) {
          callees.get(holder)?.add(calleeId);
        }
      }
    }

    return callees;
  }

  /** One callable's row. */
  private toRow(
    args: ReadCallStacksArguments,
    callable: DiscoveredCallable,
    breadth: number,
  ): MeasuredCallable {
    // Every callable is in the graph, so in one of its components.
    const component = Number(
      args.condensed.componentIdByNode.get(callable.node.id),
    );
    const measured = args.measurement.byComponent[component];
    const members = args.condensed.memberIdsByComponent[component];

    return {
      address: `${callable.node.location.filePath}#${callable.node.displayName}`,
      breadth,
      ...(Number(members?.length) > 1 ? { cycle: component } : {}),
      depth: Number(measured?.depth),
      isLowerBound: measured?.reachesUnresolved === true,
      projectName: callable.node.projectName,
    };
  }

  // 🌎 Public Methods

  /** Reads every named callable, and each named entry point's deepest path. */
  public read(args: ReadCallStacksArguments): MeasuredCallStacks {
    const rows = [...args.callablesById].filter(([, { declaration }]) =>
      this.callableIdentityService.isNamed(declaration),
    );
    const named = new Map<object, CallableId>(
      rows.map(([id, { declaration }]) => [declaration, id]),
    );

    const callees = this.listCallees(args, named);
    const positions = new Map(rows.map(([id], position) => [id, position]));
    const callables = rows.map(([id, callable]) =>
      this.toRow(args, callable, Number(callees.get(id)?.size)),
    );

    const entryPoints = args.entryPoints
      .filter(({ callableId }) => positions.has(callableId))
      .map(({ callableId }) =>
        this.callablePathsService
          .listDeepestPath({ ...args, entryPointId: callableId })
          .flatMap(({ callable }) => positions.get(callable.node.id) ?? []),
      );

    return {
      callables,
      entryPoints,
      projectNames: args.projectNames,
    };
  }
}
