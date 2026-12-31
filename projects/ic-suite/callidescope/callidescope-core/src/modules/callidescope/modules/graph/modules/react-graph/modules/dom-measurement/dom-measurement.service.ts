import { Injectable } from "@nestjs/common";

import { DomGraphService } from "../dom-graph/dom-graph.service";

import {
  DOM_METRIC_LIMITS,
  EMPTY_DOM_NODES,
} from "./dom-measurement.constants";
import { DomTreeService } from "./modules/dom-tree/dom-tree.service";

import type {
  MeasureReactArguments,
  ReactLimits,
} from "../../../../graph.types";
import type { DomNodeSummary } from "../dom-graph/dom-graph.types";
import type { CallableId, ReactResult } from "@callidescope/interface";

/** Evaluates DOM depth, breadth, and opaque vendor paths for React roots. */
@Injectable()
export class DomMeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly domGraphService: DomGraphService,
    private readonly domTreeService: DomTreeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reports exceeded DOM limits and unresolved vendor paths independently. */
  private toFindings(args: {
    limits: ReactLimits;
    projectName: string;
    rootId: CallableId;
    summary: DomNodeSummary;
  }): ReactResult[] {
    const findings: ReactResult[] = [];
    const byMetric = {
      "dom-breadth": args.summary.breadth,
      "dom-depth": args.summary.depth,
    };

    for (const { limit: limitKey, metric } of DOM_METRIC_LIMITS) {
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

    for (const frames of args.summary.unresolved) {
      findings.push({
        frames,
        isLowerBound: true,
        isUnresolved: true,
        limit: args.limits.maximumDomDepth,
        metric: "dom-depth",
        projectName: args.projectName,
        rootId: args.rootId,
        value: frames.filter((frame) => frame.kind === "dom-element").length,
      });
    }

    return findings;
  }

  // 🌎 Public Methods

  /** Measures DOM depth, breadth, and unresolved paths across the supplied roots. */
  public measureDom(args: MeasureReactArguments): ReactResult[] {
    const context = this.domGraphService.buildContext({
      templates: args.templates,
    });
    const findings: ReactResult[] = [];

    for (const rootId of args.roots) {
      if (!args.templates.has(rootId)) continue;

      const summary = this.domTreeService.measureComponent({
        children: EMPTY_DOM_NODES,
        componentId: rootId,
        context,
        state: { visitedByComponent: new Map() },
      });

      findings.push(
        ...this.toFindings({
          limits: args.limits,
          projectName: args.projectName,
          rootId,
          summary,
        }),
      );
    }

    return findings;
  }
}
