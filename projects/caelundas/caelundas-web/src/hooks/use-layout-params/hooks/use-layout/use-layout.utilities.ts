import type { LayoutName, TimelineScale } from "../../layout-names.types";
import type { LayoutChange } from "../../use-layout-params.types";

// 🌎 Public Functions

/**
 * The link change for the comparison: on is written, off leaves it out.
 */
export function toCompareChange(enabled: boolean): LayoutChange {
  return { "layout.compare": enabled ? true : undefined };
}

/**
 * The link change for opening the layout below a day: its day, with the table's extra days and pages left behind.
 */
export function toDayOpenChange(layout: LayoutName, day: string): LayoutChange {
  return {
    layout,
    "layout.ad": undefined,
    "layout.date": day,
    "layout.days": undefined,
    page: undefined,
  };
}

/**
 * The link change for a layout: the table's extra days stay behind with it.
 */
export function toLayoutChange(layout: LayoutName): LayoutChange {
  return {
    layout,
    "layout.ad": undefined,
    "layout.days": undefined,
    page: undefined,
  };
}

/**
 * The link change for the timeline's scale.
 */
export function toScaleChange(scale: TimelineScale): LayoutChange {
  return { "layout.scale": scale };
}
