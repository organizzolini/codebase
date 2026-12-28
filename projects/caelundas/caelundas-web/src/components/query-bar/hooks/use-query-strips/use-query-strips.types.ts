import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { QueryBarProperties } from "@codebase/presentation";

// 🏷️ Types

/** The layout drawn, and whether its rows are paged. */
export interface UseQueryStripsProperties {
  isPaged: boolean;
  layout: LayoutName;
}

/** The layout's say in which strips the bar draws. */
export type UseQueryStripsResult = Pick<
  QueryBarProperties,
  "entries" | "ownStrips" | "stripMenus" | "strips"
>;
