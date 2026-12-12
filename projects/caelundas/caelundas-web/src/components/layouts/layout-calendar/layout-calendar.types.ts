// 🏷️ Types

/**
 * How a scale lays out: the vendored calendar's class names, and whether the page or its content scrolls.
 */
export interface LayoutCalendarGeometry {
  classNames: Record<string, string>;
  contentClassName: string | undefined;
  scrollMode: "contained" | "page";
}
