import { Injectable } from "@nestjs/common";

import { SignaturesService } from "../../../../../../../signatures/signatures.service";

import { DocumentationService } from "./modules/documentation/documentation.service";

import type { DiscoveredCallable } from "../../../../../../../callables/callables.types";
import type { CondensedGraph, DepthMeasurement } from "../../../../graph.types";
import type { CallableId, StackFrame } from "@callidescope/interface";

/**
 * Rebuilds the single deepest call stack below an entry point.
 *
 * Only one path per entry point is materialized, following each component's
 * recorded deepest successor. Enumerating every path would cost a number that
 * grows with the branching factors, only to discard all but one.
 */
@Injectable()
export class CallablePathsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly documentationService: DocumentationService,
    private readonly signaturesService: SignaturesService,
  ) {}

  // 🔐 Private Fields

  private readonly textByCallable = new Map<
    CallableId,
    Pick<StackFrame, "documentation" | "signature">
  >();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Orders one component's members by id, then rotates the entered one first.
   * The order a walk met them depends on what else was measured.
   */
  private orderMembers(args: {
    enteredId: CallableId | undefined;
    memberIds: readonly CallableId[];
  }): readonly CallableId[] {
    const sorted = args.memberIds.toSorted((first, second) =>
      first.localeCompare(second),
    );
    const index =
      args.enteredId === undefined ? 0 : sorted.indexOf(args.enteredId);

    return index <= 0
      ? sorted
      : [...sorted.slice(index), ...sorted.slice(0, index)];
  }

  /** Reads a callable's documentation and signature once, then remembers them. */
  private readText(
    callable: DiscoveredCallable,
  ): Pick<StackFrame, "documentation" | "signature"> {
    const cached = this.textByCallable.get(callable.node.id);

    if (cached !== undefined) {
      return cached;
    }

    const text = callable.projectProgram.withChecker((checker) => {
      const source = { checker, declaration: callable.declaration };

      return {
        documentation: this.documentationService.read(source),
        signature: this.signaturesService.read(source),
      };
    });

    this.textByCallable.set(callable.node.id, text);

    return text;
  }

  // 🌎 Public Methods

  /** Walks the deepest chain below one callable and returns its frames. */
  public buildDeepestPath(args: {
    callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
    condensed: CondensedGraph;
    entryPointId: CallableId;
    measurement: DepthMeasurement;
  }): StackFrame[] {
    return this.listDeepestPath(args).map(({ callable, isCycle }) =>
      this.buildFrame({ callable, isCycle }),
    );
  }

  /**
   * Turns one callable into a frame a report can print. Public so any traversal
   * renders frames the same way.
   */
  public buildFrame(args: {
    callable: DiscoveredCallable;
    isCycle: boolean;
  }): StackFrame {
    // Read here rather than when the callable was first described: asking the
    // checker to render a type is the one part of the run that is not cheap, so
    // each callable is asked once however many stacks pass through it.
    const text = this.readText(args.callable);

    return {
      displayName: args.callable.node.displayName,
      documentation: text.documentation,
      id: args.callable.node.id,
      isCycle: args.isCycle,
      location: args.callable.node.location,
      signature: text.signature,
    };
  }

  /** Lists the callables on the deepest chain below one callable, in frame order. */
  public listDeepestPath(args: {
    callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
    condensed: CondensedGraph;
    entryPointId: CallableId;
    measurement: DepthMeasurement;
  }): { callable: DiscoveredCallable; isCycle: boolean }[] {
    const members: { callable: DiscoveredCallable; isCycle: boolean }[] = [];
    const visited = new Set<number>();

    let componentId = args.condensed.componentIdByNode.get(args.entryPointId);
    let enteredId: CallableId | undefined = args.entryPointId;

    while (componentId !== undefined && !visited.has(componentId)) {
      visited.add(componentId);

      const memberIds = args.condensed.memberIdsByComponent[componentId] ?? [];
      const isCycle = memberIds.length > 1;

      for (const memberId of this.orderMembers({ enteredId, memberIds })) {
        const callable = args.callablesById.get(memberId);

        if (callable !== undefined) {
          members.push({ callable, isCycle });
        }
      }

      const next = args.measurement.byComponent[componentId]?.deepestSuccessor;

      enteredId = undefined;
      componentId = next;
    }

    return members;
  }

  /**
   * Reads the documentation and signature of every given callable, one program at a
   * time, dropping each program's checker before the next. Frames built afterwards
   * find their text remembered instead of waking every project's checker at once.
   */
  public prepareText(callables: readonly DiscoveredCallable[]): void {
    const byProgram = new Map<
      DiscoveredCallable["projectProgram"],
      DiscoveredCallable[]
    >();

    for (const callable of callables) {
      if (this.textByCallable.has(callable.node.id)) {
        continue;
      }

      const group = byProgram.get(callable.projectProgram) ?? [];
      group.push(callable);
      byProgram.set(callable.projectProgram, group);
    }

    for (const [projectProgram, group] of byProgram) {
      for (const callable of group) {
        this.readText(callable);
      }

      projectProgram.release();
    }
  }
}
