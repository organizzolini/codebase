import { Injectable } from "@nestjs/common";

import { ComponentChildrenService } from "../../../component-children/component-children.service";
import { EMPTY_DOM_NODES } from "../../dom-measurement.constants";

import type { ReactNode, ReactTemplate } from "../../../../../../graph.types";
import type {
  DomExpansionState,
  DomGraphContext,
  DomMetricValue,
  DomNodeSummary,
} from "../../../dom-graph/dom-graph.types";
import type { CallableId, ReactFrame } from "@callidescope/interface";

/** Expands component templates and measures DOM depth, breadth, and opaque paths. */
@Injectable()
export class DomTreeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly componentChildrenService: ComponentChildrenService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Preserves template roots and marks fallback children as lower-bound paths. */
  private combineFallbackChildren(args: {
    children: readonly ReactNode[];
    context: DomGraphContext;
    roots: readonly ReactNode[];
    state: DomExpansionState;
  }): DomNodeSummary {
    const roots = this.combineNodes({
      context: args.context,
      nodes: args.roots,
      state: args.state,
    });
    const children = this.markLowerBound(
      this.combineNodes({
        context: args.context,
        nodes: args.children,
        state: args.state,
      }),
    );

    return {
      breadth: this.maximumMetric({
        candidate: children.breadth,
        current: roots.breadth,
      }),
      depth: this.maximumMetric({
        candidate: children.depth,
        current: roots.depth,
      }),
      topCount: roots.topCount + children.topCount,
      topIsLowerBound: roots.topIsLowerBound || children.topIsLowerBound,
      unresolved: [...roots.unresolved, ...children.unresolved],
    };
  }

  /** Measures sibling nodes and accumulates their direct DOM counts. */
  private combineNodes(args: {
    alternatives?: boolean;
    context: DomGraphContext;
    nodes: readonly ReactNode[];
    state: DomExpansionState;
  }): DomNodeSummary {
    const summary = this.emptySummary();

    for (const node of args.nodes) {
      const child = this.measureNode({
        context: args.context,
        node,
        state: args.state,
      });

      summary.breadth = this.maximumMetric({
        candidate: child.breadth,
        current: summary.breadth,
      });
      summary.depth = this.maximumMetric({
        candidate: child.depth,
        current: summary.depth,
      });
      summary.topCount =
        args.alternatives === true
          ? Math.max(summary.topCount, child.topCount)
          : summary.topCount + child.topCount;
      summary.topIsLowerBound =
        summary.topIsLowerBound || child.topIsLowerBound;
      for (const path of child.unresolved) {
        summary.unresolved.push(path);
      }
    }

    return summary;
  }

  /** Creates an empty set of DOM measurements. */
  private emptySummary(): DomNodeSummary {
    return {
      breadth: { frames: [], isLowerBound: false, value: 0 },
      depth: { frames: [], isLowerBound: false, value: 0 },
      topCount: 0,
      topIsLowerBound: false,
      unresolved: [],
    };
  }

  /** Marks all nonempty DOM measurements from fallback child paths as uncertain. */
  private markLowerBound(summary: DomNodeSummary): DomNodeSummary {
    return {
      breadth: {
        ...summary.breadth,
        isLowerBound: summary.breadth.isLowerBound || summary.breadth.value > 0,
      },
      depth: {
        ...summary.depth,
        isLowerBound: summary.depth.isLowerBound || summary.depth.value > 0,
      },
      topCount: summary.topCount,
      topIsLowerBound: summary.topIsLowerBound || summary.topCount > 0,
      unresolved: summary.unresolved,
    };
  }

  /** Selects the larger value and retains the first path when tied. */
  private maximumMetric(args: {
    candidate: DomMetricValue;
    current: DomMetricValue;
  }): DomMetricValue {
    return args.candidate.value > args.current.value
      ? args.candidate
      : args.current;
  }

  /** Measures traced, vendored, and recursive component nodes for DOM output. */
  private measureComponentNode(args: {
    context: DomGraphContext;
    frame: ReactFrame;
    node: ReactNode;
    state: DomExpansionState;
  }): DomNodeSummary {
    if (
      args.node.kind === "vendored-component" ||
      args.node.targetId === undefined
    ) {
      return this.opaqueLeaf({ frame: args.frame, unresolved: true });
    }

    const componentIndex =
      args.context.componentIdByCallable.get(args.node.targetId) ?? -1;
    const visited = args.state.visitedByComponent.get(componentIndex);

    if (visited?.has(args.node.targetId) === true) {
      return this.opaqueLeaf({ frame: args.frame, unresolved: false });
    }

    const summary = this.measureComponent({
      children:
        args.node.children.length === 0 ? EMPTY_DOM_NODES : args.node.children,
      componentId: args.node.targetId,
      context: args.context,
      state: args.state,
    });

    return {
      ...this.prependFrame(summary, args.frame),
      topCount: summary.topCount,
      topIsLowerBound: summary.topIsLowerBound,
    };
  }

  /** Measures template output and routes passed children through its slot. */
  private measureComponentOutput(args: {
    children: readonly ReactNode[];
    context: DomGraphContext;
    state: DomExpansionState;
    template: ReactTemplate | undefined;
  }): DomNodeSummary {
    if (args.template === undefined) {
      return this.markLowerBound(
        this.combineNodes({
          context: args.context,
          nodes: args.children,
          state: args.state,
        }),
      );
    }

    if (args.template.childrenSlot === undefined) {
      return this.combineFallbackChildren({
        children: args.children,
        context: args.context,
        roots: args.template.roots,
        state: args.state,
      });
    }

    const attached = this.componentChildrenService.attachChildren({
      children: args.children,
      roots: args.template.roots,
      slot: args.template.childrenSlot,
    });

    return attached.found
      ? this.combineNodes({
          context: args.context,
          nodes: attached.roots,
          state: args.state,
        })
      : this.combineFallbackChildren({
          children: args.children,
          context: args.context,
          roots: args.template.roots,
          state: args.state,
        });
  }

  /** Measures one JSX node, expanding traced components into their DOM output. */
  private measureNode(args: {
    context: DomGraphContext;
    node: ReactNode;
    state: DomExpansionState;
  }): DomNodeSummary {
    if (args.node.kind === "fragment") {
      return this.combineNodes({
        alternatives: args.node.alternatives === true,
        context: args.context,
        nodes: args.node.children,
        state: args.state,
      });
    }

    const frame: ReactFrame = {
      kind: args.node.kind,
      location: args.node.location,
      tagName: args.node.tagName,
    };

    if (args.node.kind === "dom-element") {
      const children = this.combineNodes({
        context: args.context,
        nodes: args.node.children,
        state: args.state,
      });
      const ownBreadth: DomMetricValue = {
        frames: [frame],
        isLowerBound: children.topIsLowerBound,
        value: children.topCount,
      };
      const withFrame = this.prependFrame(children, frame);

      return {
        breadth: this.maximumMetric({
          candidate: withFrame.breadth,
          current: ownBreadth,
        }),
        depth: {
          frames: [frame, ...children.depth.frames],
          isLowerBound: children.depth.isLowerBound,
          value: 1 + children.depth.value,
        },
        topCount: 1,
        topIsLowerBound: false,
        unresolved: withFrame.unresolved,
      };
    }

    return this.measureComponentNode({ ...args, frame });
  }

  /** Represents an opaque component leaf or recursion cut point in DOM walks. */
  private opaqueLeaf(args: {
    frame: ReactFrame;
    unresolved: boolean;
  }): DomNodeSummary {
    return {
      breadth: { frames: [], isLowerBound: false, value: 0 },
      depth: {
        frames: args.unresolved ? [args.frame] : [],
        isLowerBound: true,
        value: 0,
      },
      topCount: 0,
      topIsLowerBound: true,
      unresolved: args.unresolved ? [[args.frame]] : [],
    };
  }

  /** Prepends one frame to each retained DOM metric and unresolved path. */
  private prependFrame(
    summary: DomNodeSummary,
    frame: ReactFrame,
  ): DomNodeSummary {
    return {
      ...summary,
      breadth: {
        ...summary.breadth,
        frames: [frame, ...summary.breadth.frames],
      },
      depth: {
        ...summary.depth,
        frames: [frame, ...summary.depth.frames],
      },
      unresolved: summary.unresolved.map((frames) => [frame, ...frames]),
    };
  }

  // 🌎 Public Methods

  /** Expands a component template's DOM output and memoizes by children and cycle path. */
  public measureComponent(args: {
    children: readonly ReactNode[];
    componentId: CallableId;
    context: DomGraphContext;
    state: DomExpansionState;
  }): DomNodeSummary {
    const componentIndex =
      args.context.componentIdByCallable.get(args.componentId) ?? -1;
    const visited =
      args.state.visitedByComponent.get(componentIndex) ?? new Set();
    const memoKey = `${componentIndex}:${[...visited].toSorted().join("\u0000")}`;
    const memoByChildren =
      args.context.memo.get(args.componentId) ??
      new WeakMap<readonly ReactNode[], Map<string, DomNodeSummary>>();
    const cached = memoByChildren.get(args.children)?.get(memoKey);

    if (cached !== undefined) {
      return cached;
    }

    const nextVisited = new Map<number, ReadonlySet<CallableId>>([
      ...args.state.visitedByComponent,
      [componentIndex, new Set([...visited, args.componentId])],
    ]);
    const output = this.measureComponentOutput({
      children: args.children,
      context: args.context,
      state: { visitedByComponent: nextVisited },
      template: args.context.templates.get(args.componentId),
    });
    const result: DomNodeSummary = {
      ...output,
      breadth: this.maximumMetric({
        candidate: {
          frames: [],
          isLowerBound: output.topIsLowerBound,
          value: output.topCount,
        },
        current: output.breadth,
      }),
    };

    memoByChildren.set(
      args.children,
      new Map<string, DomNodeSummary>([
        ...(memoByChildren.get(args.children) ?? []),
        [memoKey, result],
      ]),
    );
    args.context.memo.set(args.componentId, memoByChildren);

    return result;
  }
}
