import { Injectable } from "@nestjs/common";

import { ComponentChildrenService } from "../component-children/component-children.service";

import { EMPTY_METRIC, EMPTY_NODES, EMPTY_TREE } from "./react-tree.constants";

import type { ReactNode, ReactTemplate } from "../../../../graph.types";
import type {
  ComponentExpansionState,
  ComponentGraphContext,
} from "../component-graph/component-graph.types";
import type {
  ReactMetricValue,
  ReactNodeSummary,
  ReactTreeMeasurement,
} from "./react-tree.types";
import type { CallableId, ReactFrame } from "@callidescope/interface";

/** Expands component templates once, measuring their component and DOM trees. */
@Injectable()
export class ReactTreeService {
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
    output: ReactNodeSummary;
  }): ReactNodeSummary {
    const { component, dom, unresolved } = args.output;

    return {
      component: {
        ...this.widenBreadth(component),
        depth: {
          ...component.depth,
          value: args.context.cyclicCallableIds.has(args.componentId)
            ? (args.context.componentDepthByCallable.get(args.componentId) ?? 0)
            : 1 + component.depth.value,
        },
      },
      dom: this.widenBreadth(dom),
      unresolved,
    };
  }

  /** Preserves template roots and marks fallback children as lower-bound paths. */
  private combineFallbackChildren(args: {
    children: readonly ReactNode[];
    context: ComponentGraphContext;
    roots: readonly ReactNode[];
    state: ComponentExpansionState;
  }): ReactNodeSummary {
    const { children, roots, ...walk } = args;

    return this.mergeSummaries([
      this.combineNodes({ ...walk, nodes: roots }),
      this.markLowerBound(this.combineNodes({ ...walk, nodes: children })),
    ]);
  }

  /** Measures sibling nodes and accumulates their direct counts. */
  private combineNodes(args: {
    alternatives?: boolean;
    context: ComponentGraphContext;
    nodes: readonly ReactNode[];
    state: ComponentExpansionState;
  }): ReactNodeSummary {
    const { alternatives, nodes, ...walk } = args;

    const summaries: ReactNodeSummary[] = [];

    for (const node of nodes) {
      summaries.push(this.measureNode({ ...walk, node }));
    }

    return this.mergeSummaries(summaries, alternatives);
  }

  /** Marks all nonempty measurements from fallback child paths as uncertain. */
  private markLowerBound(summary: ReactNodeSummary): ReactNodeSummary {
    return {
      component: this.markTree(summary.component),
      dom: this.markTree(summary.dom),
      unresolved: summary.unresolved,
    };
  }

  /** Marks one tree's nonempty measurements as uncertain. */
  private markTree(tree: ReactTreeMeasurement): ReactTreeMeasurement {
    return {
      breadth: {
        ...tree.breadth,
        isLowerBound: tree.breadth.isLowerBound || tree.breadth.value > 0,
      },
      depth: {
        ...tree.depth,
        isLowerBound: tree.depth.isLowerBound || tree.depth.value > 0,
      },
      topCount: tree.topCount,
      topIsLowerBound: tree.topIsLowerBound || tree.topCount > 0,
    };
  }

  /** Selects the larger value and retains the first path when tied. */
  private maximumMetric(
    current: ReactMetricValue,
    candidate: ReactMetricValue,
  ): ReactMetricValue {
    return candidate.value > current.value ? candidate : current;
  }

  /** Measures traced, vendored, and recursive component nodes. */
  private measureComponentNode(args: {
    context: ComponentGraphContext;
    frame: ReactFrame;
    node: ReactNode;
    state: ComponentExpansionState;
  }): ReactNodeSummary {
    const { context, frame, node, state } = args;

    if (node.kind === "vendored-component" || node.targetId === undefined) {
      return this.opaqueLeaf([frame]);
    }

    const componentIndex =
      context.componentIdByCallable.get(node.targetId) ?? -1;

    if (
      state.visitedByComponent.get(componentIndex)?.has(node.targetId) === true
    ) {
      return this.opaqueLeaf([]);
    }

    const summary = this.prependFrame(
      this.measureComponent({
        children: node.children.length === 0 ? EMPTY_NODES : node.children,
        componentId: node.targetId,
        context,
        state,
      }),
      frame,
    );

    return {
      ...summary,
      component: { ...summary.component, topCount: 1, topIsLowerBound: false },
    };
  }

  /** Measures template output and routes passed children through its slot. */
  private measureComponentOutput(args: {
    children: readonly ReactNode[];
    context: ComponentGraphContext;
    state: ComponentExpansionState;
    template: ReactTemplate | undefined;
  }): ReactNodeSummary {
    const { children, template, ...walk } = args;

    if (template === undefined) {
      return this.markLowerBound(
        this.combineNodes({ ...walk, nodes: children }),
      );
    }

    const { childrenSlot: slot, roots } = template;
    const attached =
      slot === undefined
        ? undefined
        : this.componentChildrenService.attachChildren({
            children,
            roots,
            slot,
          });

    return attached?.found === true
      ? this.combineNodes({ ...walk, nodes: attached.roots })
      : this.combineFallbackChildren({ ...walk, children, roots });
  }

  /** Counts one element in the DOM tree; the component tree only passes through. */
  private measureElement(
    children: ReactNodeSummary,
    frame: ReactFrame,
  ): ReactNodeSummary {
    const { component, dom, unresolved } = this.prependFrame(children, frame);

    return {
      component,
      dom: {
        breadth: this.maximumMetric(
          {
            frames: [frame],
            isLowerBound: dom.topIsLowerBound,
            value: dom.topCount,
          },
          dom.breadth,
        ),
        depth: { ...dom.depth, value: 1 + dom.depth.value },
        topCount: 1,
        topIsLowerBound: false,
      },
      unresolved,
    };
  }

  /** Measures one node, expanding traced components into their templates. */
  private measureNode(args: {
    context: ComponentGraphContext;
    node: ReactNode;
    state: ComponentExpansionState;
  }): ReactNodeSummary {
    const { node, ...walk } = args;
    const frame: ReactFrame = {
      kind: node.kind,
      location: node.location,
      tagName: node.tagName,
    };

    if (node.kind !== "dom-element" && node.kind !== "fragment") {
      return this.measureComponentNode({ ...args, frame });
    }

    const children = this.combineNodes({
      ...walk,
      alternatives: node.kind === "fragment" && node.alternatives === true,
      nodes: node.children,
    });

    return node.kind === "fragment"
      ? children
      : this.measureElement(children, frame);
  }

  /** Adds up siblings, or takes the largest count of alternatives. */
  private mergeSummaries(
    summaries: readonly ReactNodeSummary[],
    alternatives = false,
  ): ReactNodeSummary {
    const merge = (
      trees: readonly ReactTreeMeasurement[],
    ): ReactTreeMeasurement => {
      let merged = EMPTY_TREE;

      for (const tree of trees) {
        merged = {
          breadth: this.maximumMetric(merged.breadth, tree.breadth),
          depth: this.maximumMetric(merged.depth, tree.depth),
          topCount: alternatives
            ? Math.max(merged.topCount, tree.topCount)
            : merged.topCount + tree.topCount,
          topIsLowerBound: merged.topIsLowerBound || tree.topIsLowerBound,
        };
      }

      return merged;
    };

    return {
      component: merge(summaries.map((summary) => summary.component)),
      dom: merge(summaries.map((summary) => summary.dom)),
      unresolved: summaries.flatMap((summary) => summary.unresolved),
    };
  }

  /** Represents an opaque component by its frame, or a recursion cut point by none. */
  private opaqueLeaf(frames: readonly ReactFrame[]): ReactNodeSummary {
    const depth: ReactMetricValue = { frames, isLowerBound: true, value: 0 };

    return {
      component: {
        breadth: EMPTY_METRIC,
        depth: { ...depth, value: frames.length },
        topCount: 1,
        topIsLowerBound: false,
      },
      dom: {
        breadth: EMPTY_METRIC,
        depth,
        topCount: 0,
        topIsLowerBound: true,
      },
      unresolved: frames.length === 0 ? [] : [frames],
    };
  }

  /** Prepends one frame to each retained metric and unresolved path. */
  private prependFrame(
    summary: ReactNodeSummary,
    frame: ReactFrame,
  ): ReactNodeSummary {
    const prepend = (tree: ReactTreeMeasurement): ReactTreeMeasurement => ({
      ...tree,
      breadth: { ...tree.breadth, frames: [frame, ...tree.breadth.frames] },
      depth: { ...tree.depth, frames: [frame, ...tree.depth.frames] },
    });

    return {
      component: prepend(summary.component),
      dom: prepend(summary.dom),
      unresolved: summary.unresolved.map((frames) => [frame, ...frames]),
    };
  }

  /** Counts the direct children of a component toward its breadth. */
  private widenBreadth(tree: ReactTreeMeasurement): ReactTreeMeasurement {
    return {
      ...tree,
      breadth: this.maximumMetric(tree.breadth, {
        frames: [],
        isLowerBound: tree.topIsLowerBound,
        value: tree.topCount,
      }),
    };
  }

  // 🌎 Public Methods

  /** Expands a component template and memoizes by children and visited set. */
  public measureComponent(args: {
    children: readonly ReactNode[];
    componentId: CallableId;
    context: ComponentGraphContext;
    state: ComponentExpansionState;
  }): ReactNodeSummary {
    const componentIndex =
      args.context.componentIdByCallable.get(args.componentId) ?? -1;
    const visited =
      args.state.visitedByComponent.get(componentIndex) ?? new Set();
    const memoKey = `${componentIndex}:${[...visited].toSorted().join("\u0000")}`;
    const memoByChildren =
      args.context.memo.get(args.componentId) ??
      new WeakMap<readonly ReactNode[], Map<string, ReactNodeSummary>>();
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
      new Map<string, ReactNodeSummary>([
        ...(memoByChildren.get(args.children) ?? []),
        [memoKey, result],
      ]),
    );
    args.context.memo.set(args.componentId, memoByChildren);

    return result;
  }
}
