import { Injectable } from "@nestjs/common";

import {
  EMPTY_RENDER_NODES,
  RENDER_METRIC_LIMITS,
} from "../../render-measurement.constants";

import { TreeAttachmentService } from "./modules/tree-attachment/tree-attachment.service";

import type {
  RenderExpansionState,
  RenderMeasurementContext,
  RenderMetricValue,
  RenderNodeSummary,
} from "../../render-measurement.types";
import type {
  CallableId,
  RenderFrame,
  RenderNode,
  RenderTemplate,
} from "@callidescope/core";

/** Measures render metrics while expanding component templates into trees. */
@Injectable()
export class RenderMeasurementTreeService {
  // 🏗 Dependency Injection

  constructor(private readonly attachmentService: TreeAttachmentService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Preserves template roots and marks fallback children as lower-bound paths. */
  private combineFallbackChildren(args: {
    children: readonly RenderNode[];
    context: RenderMeasurementContext;
    roots: readonly RenderNode[];
    state: RenderExpansionState;
  }): RenderNodeSummary {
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

    return this.combineSummaries(roots, children);
  }

  /** Measures sibling nodes and accumulates their transparent-root counts. */
  private combineNodes(args: {
    alternatives?: boolean;
    context: RenderMeasurementContext;
    nodes: readonly RenderNode[];
    state: RenderExpansionState;
  }): RenderNodeSummary {
    const summary = this.emptySummary();

    for (const node of args.nodes) {
      const child = this.measureNode({
        context: args.context,
        node,
        state: args.state,
      });

      for (const metric of RENDER_METRIC_LIMITS) {
        summary[metric.metric] = this.maximumMetric({
          candidate: child[metric.metric],
          current: summary[metric.metric],
        });
      }

      summary.topComponentCount =
        args.alternatives === true
          ? Math.max(summary.topComponentCount, child.topComponentCount)
          : summary.topComponentCount + child.topComponentCount;
      summary.topComponentIsLowerBound =
        summary.topComponentIsLowerBound || child.topComponentIsLowerBound;
      summary.topDomCount =
        args.alternatives === true
          ? Math.max(summary.topDomCount, child.topDomCount)
          : summary.topDomCount + child.topDomCount;
      summary.topDomIsLowerBound =
        summary.topDomIsLowerBound || child.topDomIsLowerBound;
      for (const path of child.unresolved) {
        summary.unresolved.push(path);
      }
    }

    return summary;
  }

  /** Merges independent summaries while retaining each deepest metric path. */
  private combineSummaries(
    first: RenderNodeSummary,
    second: RenderNodeSummary,
  ): RenderNodeSummary {
    const result = this.emptySummary();

    for (const metric of RENDER_METRIC_LIMITS) {
      result[metric.metric] = this.maximumMetric({
        candidate: second[metric.metric],
        current: first[metric.metric],
      });
    }

    return {
      ...result,
      topComponentCount: first.topComponentCount + second.topComponentCount,
      topComponentIsLowerBound:
        first.topComponentIsLowerBound || second.topComponentIsLowerBound,
      topDomCount: first.topDomCount + second.topDomCount,
      topDomIsLowerBound: first.topDomIsLowerBound || second.topDomIsLowerBound,
      unresolved: [...first.unresolved, ...second.unresolved],
    };
  }

  /** Represents an opaque component leaf or recursion cut point. */
  private componentLeaf(args: {
    frame: RenderFrame;
    isLowerBound: boolean;
    unresolved?: boolean;
    value?: number;
  }): RenderNodeSummary {
    const summary = this.emptySummary();
    const frames = args.value === 0 ? [] : [args.frame];

    summary["component-depth"] = {
      frames,
      isLowerBound: args.isLowerBound,
      value: args.value ?? 1,
    };
    summary["dom-depth"] = {
      frames,
      isLowerBound: args.isLowerBound,
      value: 0,
    };
    summary.topComponentCount = 1;
    summary.topDomIsLowerBound = args.isLowerBound;
    summary.unresolved = args.unresolved === true ? [[args.frame]] : [];

    return summary;
  }

  /** Creates an empty set of render measurements. */
  private emptySummary(): RenderNodeSummary {
    return {
      "component-breadth": { frames: [], isLowerBound: false, value: 0 },
      "component-depth": { frames: [], isLowerBound: false, value: 0 },
      "dom-breadth": { frames: [], isLowerBound: false, value: 0 },
      "dom-depth": { frames: [], isLowerBound: false, value: 0 },
      topComponentCount: 0,
      topComponentIsLowerBound: false,
      topDomCount: 0,
      topDomIsLowerBound: false,
      unresolved: [],
    };
  }

  /** Marks all nonempty measurements from fallback child paths as uncertain. */
  private markLowerBound(summary: RenderNodeSummary): RenderNodeSummary {
    const result = { ...summary };

    for (const { metric } of RENDER_METRIC_LIMITS) {
      const value = summary[metric];

      result[metric] = {
        ...value,
        isLowerBound: value.isLowerBound || value.value > 0,
      };
    }

    return {
      ...result,
      topComponentIsLowerBound:
        summary.topComponentIsLowerBound || summary.topComponentCount > 0,
      topDomIsLowerBound: summary.topDomIsLowerBound || summary.topDomCount > 0,
    };
  }

  /** Selects the larger value and retains the first path when tied. */
  private maximumMetric(args: {
    candidate: RenderMetricValue;
    current: RenderMetricValue;
  }): RenderMetricValue {
    return args.candidate.value > args.current.value
      ? args.candidate
      : args.current;
  }

  /** Measures traced, vendored, and recursive component nodes. */
  private measureComponentNode(args: {
    context: RenderMeasurementContext;
    frame: RenderFrame;
    node: RenderNode;
    state: RenderExpansionState;
  }): RenderNodeSummary {
    if (args.node.kind === "vendored-component") {
      return this.componentLeaf({
        frame: args.frame,
        isLowerBound: true,
        unresolved: true,
      });
    }

    if (args.node.targetId === undefined) {
      return this.componentLeaf({
        frame: args.frame,
        isLowerBound: true,
        unresolved: true,
      });
    }

    const componentIndex =
      args.context.componentIdByCallable.get(args.node.targetId) ?? -1;
    const visited = args.state.visitedByComponent.get(componentIndex);

    if (visited?.has(args.node.targetId) === true) {
      return this.componentLeaf({
        frame: args.frame,
        isLowerBound: true,
        value: 0,
      });
    }

    const summary = this.measureComponent({
      children:
        args.node.children.length === 0
          ? EMPTY_RENDER_NODES
          : args.node.children,
      componentId: args.node.targetId,
      context: args.context,
      state: args.state,
    });

    return {
      ...this.prependFrame(summary, args.frame),
      topComponentCount: 1,
      topComponentIsLowerBound: false,
      topDomCount: summary.topDomCount,
      topDomIsLowerBound: summary.topDomIsLowerBound,
    };
  }

  /** Measures template output and routes passed children through its slot. */
  private measureComponentOutput(args: {
    children: readonly RenderNode[];
    context: RenderMeasurementContext;
    state: RenderExpansionState;
    template: RenderTemplate | undefined;
  }): RenderNodeSummary {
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

    const attached = this.attachmentService.attachChildren({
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

  /** Measures a component after recording its member in the active SCC path. */
  private measureComponentSummary(args: {
    args: {
      children: readonly RenderNode[];
      componentId: CallableId;
      context: RenderMeasurementContext;
      state: RenderExpansionState;
    };
    componentIndex: number;
    visited: ReadonlySet<CallableId>;
  }): RenderNodeSummary {
    const nextVisited = new Map<number, ReadonlySet<CallableId>>([
      ...args.args.state.visitedByComponent,
      [args.componentIndex, new Set([...args.visited, args.args.componentId])],
    ]);

    const output = this.measureComponentOutput({
      children: args.args.children,
      context: args.args.context,
      state: { visitedByComponent: nextVisited },
      template: args.args.context.templates.get(args.args.componentId),
    });
    const componentDepth = args.args.context.cyclicCallableIds.has(
      args.args.componentId,
    )
      ? (args.args.context.componentDepthByCallable.get(
          args.args.componentId,
        ) ?? 0)
      : 1 + output["component-depth"].value;

    return {
      ...output,
      "component-breadth": this.maximumMetric({
        candidate: {
          frames: [],
          isLowerBound: output.topComponentIsLowerBound,
          value: output.topComponentCount,
        },
        current: output["component-breadth"],
      }),
      "component-depth": {
        ...output["component-depth"],
        value: componentDepth,
      },
      "dom-breadth": this.maximumMetric({
        candidate: {
          frames: [],
          isLowerBound: output.topDomIsLowerBound,
          value: output.topDomCount,
        },
        current: output["dom-breadth"],
      }),
    };
  }

  /** Measures one node, expanding traced components into their templates. */
  private measureNode(args: {
    context: RenderMeasurementContext;
    node: RenderNode;
    state: RenderExpansionState;
  }): RenderNodeSummary {
    const frame: RenderFrame = {
      kind: args.node.kind,
      location: args.node.location,
      tagName: args.node.tagName,
    };

    if (args.node.kind === "fragment") {
      const summary = this.combineNodes({
        alternatives: args.node.alternatives === true,
        context: args.context,
        nodes: args.node.children,
        state: args.state,
      });
      return args.node.tagName === ""
        ? summary
        : this.prependFrame(summary, frame);
    }

    if (args.node.kind === "dom-element") {
      const children = this.combineNodes({
        context: args.context,
        nodes: args.node.children,
        state: args.state,
      });
      const ownBreadth: RenderMetricValue = {
        frames: [frame],
        isLowerBound: children.topDomIsLowerBound,
        value: children.topDomCount,
      };
      const withFrame = this.prependFrame(children, frame);

      return {
        ...withFrame,
        "dom-breadth": this.maximumMetric({
          candidate: withFrame["dom-breadth"],
          current: ownBreadth,
        }),
        "dom-depth": {
          frames: [frame, ...children["dom-depth"].frames],
          isLowerBound: children["dom-depth"].isLowerBound,
          value: 1 + children["dom-depth"].value,
        },
        topComponentCount: children.topComponentCount,
        topComponentIsLowerBound: children.topComponentIsLowerBound,
        topDomCount: 1,
        topDomIsLowerBound: false,
      };
    }

    return this.measureComponentNode({ ...args, frame });
  }

  /** Prepends one transparent frame to each retained metric path. */
  private prependFrame(
    summary: RenderNodeSummary,
    frame: RenderFrame,
  ): RenderNodeSummary {
    const result = { ...summary };

    for (const { metric } of RENDER_METRIC_LIMITS) {
      result[metric] = {
        ...summary[metric],
        frames: [frame, ...summary[metric].frames],
      };
    }

    result.unresolved = summary.unresolved.map((frames) => [frame, ...frames]);
    return result;
  }

  // 🌎 Public Methods

  /** Expands a component template and memoizes by children and visited set. */
  public measureComponent(args: {
    children: readonly RenderNode[];
    componentId: CallableId;
    context: RenderMeasurementContext;
    state: RenderExpansionState;
  }): RenderNodeSummary {
    const componentIndex =
      args.context.componentIdByCallable.get(args.componentId) ?? -1;
    const visited =
      args.state.visitedByComponent.get(componentIndex) ?? new Set();
    const visitedKey = [...visited].toSorted().join("\u0000");
    const memoByChildren =
      args.context.memo.get(args.componentId) ??
      new WeakMap<readonly RenderNode[], Map<string, RenderNodeSummary>>();
    const memoKey = `${componentIndex}:${visitedKey}`;
    const cached = memoByChildren.get(args.children)?.get(memoKey);

    if (cached !== undefined) {
      return cached;
    }

    const result = this.measureComponentSummary({
      args: {
        children: args.children,
        componentId: args.componentId,
        context: args.context,
        state: args.state,
      },
      componentIndex,
      visited,
    });
    const cachedByKey = new Map<string, RenderNodeSummary>([
      ...(memoByChildren.get(args.children) ?? []),
      [memoKey, result],
    ]);

    memoByChildren.set(args.children, cachedByKey);
    args.context.memo.set(args.componentId, memoByChildren);

    return result;
  }
}
