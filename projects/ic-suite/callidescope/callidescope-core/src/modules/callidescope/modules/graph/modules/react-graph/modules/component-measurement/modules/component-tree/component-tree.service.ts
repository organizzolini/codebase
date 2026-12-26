import { Injectable } from "@nestjs/common";

import { ComponentChildrenService } from "../../../component-children/component-children.service";
import { EMPTY_COMPONENT_NODES } from "../../component-measurement.constants";

import type { ReactNode, ReactTemplate } from "../../../../../../graph.types";
import type {
  ComponentExpansionState,
  ComponentGraphContext,
  ComponentMetricValue,
  ComponentNodeSummary,
} from "../../../component-graph/component-graph.types";
import type { CallableId, ReactFrame } from "@callidescope/interface";

/** Expands component templates and measures component depth and breadth. */
@Injectable()
export class ComponentTreeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly componentChildrenService: ComponentChildrenService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Folds one component's own breadth and condensed cycle depth into its output. */
  private buildComponentSummary(args: {
    componentId: CallableId;
    context: ComponentGraphContext;
    output: ComponentNodeSummary;
  }): ComponentNodeSummary {
    const componentDepth = args.context.cyclicCallableIds.has(args.componentId)
      ? (args.context.componentDepthByCallable.get(args.componentId) ?? 0)
      : 1 + args.output.depth.value;

    return {
      ...args.output,
      breadth: this.maximumMetric({
        candidate: {
          frames: [],
          isLowerBound: args.output.topIsLowerBound,
          value: args.output.topCount,
        },
        current: args.output.breadth,
      }),
      depth: {
        ...args.output.depth,
        value: componentDepth,
      },
    };
  }

  /** Preserves template roots and marks fallback children as lower-bound paths. */
  private combineFallbackChildren(args: {
    children: readonly ReactNode[];
    context: ComponentGraphContext;
    roots: readonly ReactNode[];
    state: ComponentExpansionState;
  }): ComponentNodeSummary {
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
    };
  }

  /** Measures sibling nodes and accumulates their direct component counts. */
  private combineNodes(args: {
    alternatives?: boolean;
    context: ComponentGraphContext;
    nodes: readonly ReactNode[];
    state: ComponentExpansionState;
  }): ComponentNodeSummary {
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
    }

    return summary;
  }

  /** Represents an opaque component leaf or recursion cut point. */
  private componentLeaf(args: {
    frame: ReactFrame;
    value: 0 | 1;
  }): ComponentNodeSummary {
    return {
      breadth: { frames: [], isLowerBound: false, value: 0 },
      depth: {
        frames: args.value === 0 ? [] : [args.frame],
        isLowerBound: true,
        value: args.value,
      },
      topCount: 1,
      topIsLowerBound: false,
    };
  }

  /** Creates an empty set of component measurements. */
  private emptySummary(): ComponentNodeSummary {
    return {
      breadth: { frames: [], isLowerBound: false, value: 0 },
      depth: { frames: [], isLowerBound: false, value: 0 },
      topCount: 0,
      topIsLowerBound: false,
    };
  }

  /** Marks all nonempty measurements from fallback child paths as uncertain. */
  private markLowerBound(summary: ComponentNodeSummary): ComponentNodeSummary {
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
    };
  }

  /** Selects the larger value and retains the first path when tied. */
  private maximumMetric(args: {
    candidate: ComponentMetricValue;
    current: ComponentMetricValue;
  }): ComponentMetricValue {
    return args.candidate.value > args.current.value
      ? args.candidate
      : args.current;
  }

  /** Measures traced, vendored, and recursive component nodes. */
  private measureComponentNode(args: {
    context: ComponentGraphContext;
    frame: ReactFrame;
    node: ReactNode;
    state: ComponentExpansionState;
  }): ComponentNodeSummary {
    if (
      args.node.kind === "vendored-component" ||
      args.node.targetId === undefined
    ) {
      return this.componentLeaf({ frame: args.frame, value: 1 });
    }

    const componentIndex =
      args.context.componentIdByCallable.get(args.node.targetId) ?? -1;
    const visited = args.state.visitedByComponent.get(componentIndex);

    if (visited?.has(args.node.targetId) === true) {
      return this.componentLeaf({ frame: args.frame, value: 0 });
    }

    const summary = this.measureComponent({
      children:
        args.node.children.length === 0
          ? EMPTY_COMPONENT_NODES
          : args.node.children,
      componentId: args.node.targetId,
      context: args.context,
      state: args.state,
    });

    return {
      ...this.prependFrame(summary, args.frame),
      topCount: 1,
      topIsLowerBound: false,
    };
  }

  /** Measures template output and routes passed children through its slot. */
  private measureComponentOutput(args: {
    children: readonly ReactNode[];
    context: ComponentGraphContext;
    state: ComponentExpansionState;
    template: ReactTemplate | undefined;
  }): ComponentNodeSummary {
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

  /** Measures one node, expanding traced components into their templates. */
  private measureNode(args: {
    context: ComponentGraphContext;
    node: ReactNode;
    state: ComponentExpansionState;
  }): ComponentNodeSummary {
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
      return this.prependFrame(
        this.combineNodes({
          context: args.context,
          nodes: args.node.children,
          state: args.state,
        }),
        frame,
      );
    }

    return this.measureComponentNode({ ...args, frame });
  }

  /** Prepends one transparent frame to each retained component metric path. */
  private prependFrame(
    summary: ComponentNodeSummary,
    frame: ReactFrame,
  ): ComponentNodeSummary {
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
    };
  }

  // 🌎 Public Methods

  /** Expands a component template and memoizes by children and visited set. */
  public measureComponent(args: {
    children: readonly ReactNode[];
    componentId: CallableId;
    context: ComponentGraphContext;
    state: ComponentExpansionState;
  }): ComponentNodeSummary {
    const componentIndex =
      args.context.componentIdByCallable.get(args.componentId) ?? -1;
    const visited =
      args.state.visitedByComponent.get(componentIndex) ?? new Set();
    const memoKey = `${componentIndex}:${[...visited].toSorted().join("\u0000")}`;
    const memoByChildren =
      args.context.memo.get(args.componentId) ??
      new WeakMap<readonly ReactNode[], Map<string, ComponentNodeSummary>>();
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
    const result = this.buildComponentSummary({
      componentId: args.componentId,
      context: args.context,
      output,
    });

    memoByChildren.set(
      args.children,
      new Map<string, ComponentNodeSummary>([
        ...(memoByChildren.get(args.children) ?? []),
        [memoKey, result],
      ]),
    );
    args.context.memo.set(args.componentId, memoByChildren);

    return result;
  }
}
