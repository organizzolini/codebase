import { Injectable } from "@nestjs/common";

import { Layout } from "./layout.entities";
import { COLUMN_MINUTES, DEFAULT_TIMELINE_SCALE } from "./layouts.constants";
import { TimelineScale } from "./timeline-scale.entities";

import type { GraphQLData } from "../../caelundas-api.types";
import type { LayoutGridEntity } from "./layouts.entities";

/**
 * Works out what a layout draws: the width of a timeline column.
 */
@Injectable()
export class LayoutsService {
  // 🏗 Dependency Injection

  public constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * What a layout draws beyond its days: a timeline column's length.
   */
  public findGrid(
    layout: Layout,
    scale: null | TimelineScale | undefined,
  ): GraphQLData<LayoutGridEntity> {
    return {
      columnMinutes:
        layout === Layout.TIMELINE
          ? COLUMN_MINUTES[scale ?? DEFAULT_TIMELINE_SCALE]
          : null,
    };
  }
}
