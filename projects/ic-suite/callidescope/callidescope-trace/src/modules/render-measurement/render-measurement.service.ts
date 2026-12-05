import { Injectable } from "@nestjs/common";

import { RenderMeasurementTreeService } from "./modules/render-measurement-tree/render-measurement-tree.service";
import { RenderMeasurementContextService } from "./render-measurement-context.service";
import {
  EMPTY_RENDER_NODES,
  RENDER_METRIC_LIMITS,
} from "./render-measurement.constants";

import type {
  MeasureRenderArguments,
  RenderNodeSummary,
} from "./render-measurement.types";
import type {
  CallableId,
  RenderFinding,
  RenderLimits,
} from "@callidescope/core";

/** Reports render depth and breadth findings for configured component roots. */
@Injectable()
export class RenderMeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly contextService: RenderMeasurementContextService,
    private readonly treeService: RenderMeasurementTreeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Emits findings only for configured metrics whose measured value is exceeded. */
  private toFindings(args: {
    limits: RenderLimits;
    rootId: CallableId;
    summary: RenderNodeSummary;
  }): RenderFinding[] {
    const findings: RenderFinding[] = [];

    for (const { limit: limitKey, metric } of RENDER_METRIC_LIMITS) {
      const limit = args.limits[limitKey];
      const measured = args.summary[metric];

      if (limit === undefined || measured.value <= limit) {
        continue;
      }

      findings.push({
        frames: measured.frames,
        isLowerBound: measured.isLowerBound,
        limit,
        metric,
        rootId: args.rootId,
        value: measured.value,
      });
    }

    return findings;
  }

  // 🌎 Public Methods

  /** Measures configured render metrics below the supplied entry-point roots. */
  public measureRender(args: MeasureRenderArguments): RenderFinding[] {
    const context = this.contextService.buildContext(args);
    const findings: RenderFinding[] = [];

    for (const rootId of args.roots) {
      if (!args.templates.has(rootId)) {
        continue;
      }

      const summary = this.treeService.measureComponent({
        children: EMPTY_RENDER_NODES,
        componentId: rootId,
        context,
        state: { visitedByComponent: new Map() },
      });
      findings.push(
        ...this.toFindings({ limits: args.limits, rootId, summary }),
      );
    }

    return findings;
  }
}
