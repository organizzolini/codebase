// 🏷️ Types

import type { CSSProperties, RefObject as ReferenceObject } from "react";

/**
 * The reference and style to put on the toolbar's element.
 */
export interface UseToolbarStickyResult {
  reference: ReferenceObject<HTMLDivElement | null>;
  /**
   * Pins the toolbar's bottom strip to the top of the page; none when not enabled.
   */
  style: CSSProperties | undefined;
}
