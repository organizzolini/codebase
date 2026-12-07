import type { MeandersPage } from "../../../../components/gallery/meander-gallery/meanders-api.types";
import type { PageWindow } from "../../use-meanders.types";

// 🏷️ Types

/**
 * Checks a page window and lists its unread pages.
 */
export interface UsePagingWindowResult {
  /**
   * Whether a window may be shown: pages that exist, in order.
   */
  fitsWindow: (range: PageWindow, pageCount: number) => boolean;
  /**
   * Lists the pages of a window not read yet, by their number.
   */
  listMissing: (
    range: PageWindow,
    pages: Readonly<Record<number, MeandersPage>>,
  ) => number[];
  // TODO: Declare what the hook returns.
}
