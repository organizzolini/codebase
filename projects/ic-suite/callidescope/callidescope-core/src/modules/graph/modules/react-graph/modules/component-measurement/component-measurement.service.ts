import { Injectable } from "@nestjs/common";

import { ComponentGraphService } from "../component-graph/component-graph.service";

import {
  COMPONENT_METRIC_LIMITS,
  EMPTY_COMPONENT_NODES,
} from "./component-measurement.constants";
import { ComponentTreeService } from "./modules/component-tree/component-tree.service";

import type {
  MeasureReactArguments,
  ReactLimits,
} from "../../../../graph.types";
import type {
  ComponentNodeSummary,
  MeasureComponentRootArguments,
} from "../component-graph/component-graph.types";
import type { CallableId, ReactResult } from "@callidescope/interface";

/** Evaluates component depth and breadth limits for configured React roots. */
@Injectable()
export class ComponentMeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly componentGraphService: ComponentGraphService,
    private readonly componentTreeService: ComponentTreeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Converts exceeded component limits into reported findings. */
  private toFindings(args: {
    limits: ReactLimits;
    projectName: string;
    rootId: CallableId;
    summary: ComponentNodeSummary;
  }): ReactResult[] {
    const findings: ReactResult[] = [];
    const byMetric = {
      "component-breadth": args.summary.breadth,
      "component-depth": args.summary.depth,
    };

    for (const { limit: limitKey, metric } of COMPONENT_METRIC_LIMITS) {
      const limit = args.limits[limitKey];
      const measured = byMetric[metric];

      if (limit === undefined || measured.value <= limit) {
        continue;
      }

      findings.push({
        frames: measured.frames,
        isLowerBound: measured.isLowerBound,
        limit,
        metric,
        projectName: args.projectName,
        rootId: args.rootId,
        value: measured.value,
      });
    }

    return findings;
  }

  // 🌎 Public Methods

  /** Measures component depth and breadth across the supplied roots. */
  public measureComponents(args: MeasureReactArguments): ReactResult[] {
    const context = this.componentGraphService.buildContext({
      templates: args.templates,
    });
    const findings: ReactResult[] = [];

    for (const rootId of args.roots) {
      findings.push(
        ...this.measureRoot({
          context,
          limits: args.limits,
          projectName: args.projectName,
          rootId,
        }),
      );
    }

    return findings;
  }

  /** Measures one component root against its project's component limits. */
  public measureRoot(args: MeasureComponentRootArguments): ReactResult[] {
    if (!args.context.templates.has(args.rootId)) {
      return [];
    }

    const summary = this.componentTreeService.measureComponent({
      children: EMPTY_COMPONENT_NODES,
      componentId: args.rootId,
      context: args.context,
      state: { visitedByComponent: new Map() },
    });

    return this.toFindings({
      limits: args.limits,
      projectName: args.projectName,
      rootId: args.rootId,
      summary,
    });
  }
}
