import { Injectable } from "@nestjs/common";

import { Layout } from "./layout.entities";
import { COLUMN_MINUTES, DEFAULT_TIMELINE_SCALE } from "./layouts.constants";
import { LayoutGridEntity } from "./layouts.entities";
import { TimelineScale } from "./timeline-scale.entities";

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
  ): LayoutGridEntity {
    return Object.assign(new LayoutGridEntity(), {
      columnMinutes:
        layout === Layout.TIMELINE
          ? COLUMN_MINUTES[scale ?? DEFAULT_TIMELINE_SCALE]
          : null,
    });
  }
}
