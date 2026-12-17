import { Injectable } from "@nestjs/common";

import { graphDrawDryRunMessages } from "../../render.constants";
import { RenderEntitiesService } from "../render-entities/render-entities.service";
import { RenderOptionsService } from "../render-options/render-options.service";

import type { GraphPlan } from "../render-options/render-options.types";

/** What the drawing commands share: the lines a dry run logs. */
@Injectable()
export class RenderCommandService {
  // 🏗 Dependency Injection

  constructor(
    private readonly renderEntities: RenderEntitiesService,
    private readonly renderOptions: RenderOptionsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The dry-run lines: what would be drawn and written, with no connection made. */
  dryRun(plan: GraphPlan, decorator: string): string[] {
    const files = this.renderEntities.resolveFiles(plan.entities);
    return [
      ...graphDrawDryRunMessages(plan, files, decorator),
      ...this.renderOptions.graphOutputDryRunMessages(plan.outputs),
    ];
  }
}
