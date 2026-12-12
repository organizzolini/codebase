import type { CSSProperties, ReactNode } from "react";

// 🏷️ Types

/**
 * What row label gives.
 */
export interface UseEventGroupTimelineResult {
  /**
   * The caret a group row leads with: right when closed, down.
   */
  createRowCaret: (collapsed: boolean) => ReactNode;
  /**
   * The class and tint of a row's name pill; muted.
   */
  getRowPill: (
    fallback: boolean,
    color?: string,
  ) => { className: string; style: CSSProperties | undefined };
}
