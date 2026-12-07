// 🏷️ Types

import type { PageData } from "../../../components/calendar/events-calendar/components/events-api/events-api.types";

/**
 * The page strip's range texts.
 */
export interface UsePageStripResult {
  /**
   * The rows a page covers, such as "26–50".
   */
  getPageRange: (page: number, size: number, total: number) => string;
  /**
   * The rows the page shows, such as "1 to 25 of 130".
   */
  getShownRange: (page: PageData) => string;
}
