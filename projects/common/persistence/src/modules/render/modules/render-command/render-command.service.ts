import { Injectable } from "@nestjs/common";

import { graphDrawDryRunMessages } from "../../render.constants";
import { RenderService } from "../../render.service";
import { RenderEdgesService } from "../render-edges/render-edges.service";
import { RenderEntitiesService } from "../render-entities/render-entities.service";
import { RenderNodesService } from "../render-nodes/render-nodes.service";
import { RenderOptionsService } from "../render-options/render-options.service";

import type {
  GraphCommandOptions,
  GraphPlan,
} from "../render-options/render-options.types";
import type { RenderCommandDrawing } from "./render-command.types";

/** What the drawing commands share: a dry run's lines, and drawing an edge entity. */
@Injectable()
export class RenderCommandService {
  // 🏗 Dependency Injection

  constructor(
    private readonly renderEdges: RenderEdgesService,
    private readonly renderEntities: RenderEntitiesService,
    private readonly renderNodes: RenderNodesService,
    private readonly renderOptions: RenderOptionsService,
    private readonly renderService: RenderService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Validates `options`, then draws the edge entity they pick and returns the
   * lines to log. A dry run only names what it would draw.
   */
  async drawEdges(
    options: GraphCommandOptions,
    drawing: RenderCommandDrawing,
  ): Promise<string[]> {
    const plan = this.renderOptions.plan(options);
    if (options.dryRun === true) {
      return this.dryRun(plan, drawing.decorator);
    }
    const { dataSource, picked } = await this.renderEntities.prepareEdge(
      plan,
      drawing,
    );
    const edge = this.renderEntities.describeEdge(picked);
    return this.renderService.render(plan, {
      dataSource,
      direction: drawing.direction,
      read: async (paging) => {
        const graph = await this.renderEdges.load(
          dataSource,
          dataSource.getMetadata(picked),
          {
            edge,
            fields: plan.fields,
            filters: plan.filters,
            paging,
            sorts: plan.sorts,
            truncateBreadth: plan.truncateBreadth,
            truncateDepth: plan.truncateDepth,
          },
        );
        return this.renderNodes.relabel(dataSource, graph, { edge, picked });
      },
    });
  }

  /** The dry-run lines: what would be drawn and written, with no connection made. */
  dryRun(plan: GraphPlan, decorator: string): string[] {
    const files = this.renderEntities.resolveFiles(plan.entities);
    return [
      ...graphDrawDryRunMessages(plan, files, decorator),
      ...this.renderOptions.graphOutputDryRunMessages(plan.outputs),
    ];
  }
}
