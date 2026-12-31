import { Injectable } from "@nestjs/common";

import { ComponentGraphService } from "./modules/component-graph/component-graph.service";
import { EMPTY_NODES } from "./modules/react-tree/react-tree.constants";
import { ReactTreeService } from "./modules/react-tree/react-tree.service";
import { REACT_METRIC_LIMITS } from "./react-graph.constants";

import type { MeasureReactArguments } from "../../graph.types";
import type { MeasuredReactRoot } from "./react-graph.types";
import type { ReactResult } from "@callidescope/interface";

/**
 * Measures the component and DOM trees below one group of React roots.
 */
@Injectable()
export class ReactGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly componentGraphService: ComponentGraphService,
    private readonly reactTreeService: ReactTreeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Converts one tree's exceeded limits into reported findings. */
  private toFindings(
    root: MeasuredReactRoot,
    tree: keyof typeof REACT_METRIC_LIMITS,
  ): ReactResult[] {
    const { limits, projectName, rootId, summary } = root;

    return REACT_METRIC_LIMITS[tree].flatMap(({ limit, metric, value }) => {
      const maximum = limits[limit];
      const measured = summary[tree][value];

      return maximum === undefined || measured.value <= maximum
        ? []
        : [{ ...measured, limit: maximum, metric, projectName, rootId }];
    });
  }

  // 🌎 Public Methods

  /** Reports the component limits one measured root exceeds. */
  public measureComponents(root: MeasuredReactRoot): ReactResult[] {
    return this.toFindings(root, "component");
  }

  /** Reports the DOM limits one measured root exceeds, and its unresolved paths. */
  public measureDom(root: MeasuredReactRoot): ReactResult[] {
    return [
      ...this.toFindings(root, "dom"),
      ...root.summary.unresolved.map((frames): ReactResult => ({
        frames,
        isLowerBound: true,
        isUnresolved: true,
        limit: root.limits.maximumDomDepth,
        metric: "dom-depth",
        projectName: root.projectName,
        rootId: root.rootId,
        value: frames.filter((frame) => frame.kind === "dom-element").length,
      })),
    ];
  }

  /** Measures both trees, listing each root's component findings before its DOM ones. */
  public measureReact(args: MeasureReactArguments): ReactResult[] {
    const { limits, projectName, templates } = args;
    const context = this.componentGraphService.buildContext({ templates });

    const findings: ReactResult[] = [];

    for (const rootId of args.roots.filter((id) => templates.has(id))) {
      const summary = this.reactTreeService.measureComponent({
        children: EMPTY_NODES,
        componentId: rootId,
        context,
        state: { visitedByComponent: new Map() },
      });
      const root = { limits, projectName, rootId, summary };

      findings.push(...this.measureComponents(root), ...this.measureDom(root));
    }

    return findings;
  }
}
