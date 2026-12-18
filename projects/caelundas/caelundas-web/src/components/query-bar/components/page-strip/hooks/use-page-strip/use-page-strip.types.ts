import type { PageData } from "../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { QueryMenuOptionChoice } from "../../../../../query-menu-tree/components/query-menu-option-button-group/query-menu-option-button-group.types";
import type { QueryMenuModel } from "../../../query-strip/query-strip.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * The page the table shows; none until it is read.
 */
export interface UsePageStripProperties {
  page: null | PageData | undefined;
}

/**
 * The Page strip's model: its pages, sizes, range and steps.
 */
export interface UsePageStripResult {
  hint: string | undefined;
  icon: ReactNode;
  /**
   * The list of pages, each with the rows it covers.
   */
  menu: QueryMenuModel;
  /**
   * Steps to the next page; absent on the last.
   */
  onNext: (() => void) | undefined;
  /**
   * Steps to the previous page; absent on the first.
   */
  onPrevious: (() => void) | undefined;
  /**
   * The rows the page shows, such as "1 to 25 of 130".
   */
  range: string;
  sizes: UsePageStripSizes;
  title: string;
}

/**
 * The page sizes as a button group's props.
 */
export interface UsePageStripSizes {
  label: string;
  onValueChange: (value: string) => void;
  options: readonly QueryMenuOptionChoice[];
  value: string;
}
