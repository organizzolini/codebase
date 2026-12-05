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
  RenderNodeSummary,
} from "./render-measurement.types";
import type {
  CallableId,
  RenderFinding,
  RenderLimits,
  RenderTemplate,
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
  ): RenderFinding[] {
    const templates = new Map<CallableId, RenderTemplate>();

    for (const callable of args.collection.byId.values()) {
      const template = this.renderSitesService.collectTemplate({
        callable,
        collection: args.collection,
      });

      if (template !== undefined) {
        templates.set(template.componentId, template);
      }
    }

    const findings: RenderFinding[] = [];

    for (const group of args.groups) {
      const context = this.contextService.buildContext({ ...group, templates });

      for (const rootId of group.roots) {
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
          ...this.toFindings({ limits: group.limits, rootId, summary }),
        );
      }
    }

    return findings;
  }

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
