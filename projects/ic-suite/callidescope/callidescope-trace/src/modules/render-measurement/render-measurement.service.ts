import { Injectable } from "@nestjs/common";

import { RenderSitesService } from "../render-sites/render-sites.service";

import { RenderMeasurementTreeService } from "./modules/render-measurement-tree/render-measurement-tree.service";
import { RenderMeasurementContextService } from "./render-measurement-context.service";
import {
  EMPTY_RENDER_NODES,
  RENDER_METRIC_LIMITS,
} from "./render-measurement.constants";

import type {
  MeasureRenderArguments,
  MeasureRenderCollectionArguments,
  ReactNodeSummary,
} from "./render-measurement.types";
import type {
  CallableId,
  ReactLimits,
  ReactResult,
  ReactTemplate,
} from "@callidescope/core";

/** Reports render depth and breadth findings for configured component roots. */
@Injectable()
export class RenderMeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly contextService: RenderMeasurementContextService,
    private readonly treeService: RenderMeasurementTreeService,
    private readonly renderSitesService: RenderSitesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reports exceeded limits and opaque render paths independently. */
  private toFindings(args: {
    limits: ReactLimits;
    rootId: CallableId;
    summary: ReactNodeSummary;
  }): ReactResult[] {
    const findings: ReactResult[] = [];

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

    for (const frames of args.summary.unresolved) {
      findings.push({
        frames,
        isLowerBound: true,
        isUnresolved: true,
        limit: args.limits.maximumDomDepth,
        metric: "dom-depth",
        rootId: args.rootId,
        value: frames.filter((frame) => frame.kind === "dom-element").length,
      });
    }

    return findings;
  }

  // 🌎 Public Methods

  /** Collects templates once, then measures each group's roots with its own limits. */
  public measureCollection(
    args: MeasureRenderCollectionArguments,
  ): ReactResult[] {
    const templates = new Map<CallableId, ReactTemplate>();

    for (const callable of args.collection.byId.values()) {
      const template = this.renderSitesService.collectTemplate({
        callable,
        collection: args.collection,
      });

      if (template !== undefined) {
        templates.set(template.componentId, template);
      }
    }

    const findings: ReactResult[] = [];

    for (const rootGroup of args.rootGroups) {
      const context = this.contextService.buildContext({
        ...rootGroup,
        templates,
      });

      for (const rootId of rootGroup.roots) {
        if (!templates.has(rootId)) {
          continue;
        }

        const summary = this.treeService.measureComponent({
          children: EMPTY_RENDER_NODES,
          componentId: rootId,
          context,
          state: { visitedByComponent: new Map() },
        });
        findings.push(
          ...this.toFindings({
            limits: rootGroup.limits,
            rootId,
            summary,
          }),
        );
      }
    }

    return findings;
  }

  /** Measures configured React metrics below the supplied entry-point roots. */
  public measureRender(args: MeasureRenderArguments): ReactResult[] {
    const context = this.contextService.buildContext(args);
    const findings: ReactResult[] = [];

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
