import type { LibraryFacetsResult } from "../../library-page.types";
import type { LIBRARY_FILTER_ICONS } from "./library-toolbar.constants";
import type { LucideIcon } from "lucide-react";

// 🏷️ Types

/** The facet lists a filter field draws its options from. */
export type LibraryFacetKey = keyof Omit<LibraryFacetsResult, "__typename">;

/** A filter's key in the URL, one per Filter menu field. */
export type LibraryFilterKey = keyof typeof LIBRARY_FILTER_ICONS;

/** One option of a nested menu: its value, wording, icon, and, for a category, the options it holds. */
export interface LibraryOption {
  children?: readonly LibraryOption[];
  icon: LucideIcon;
  label: string;
  value: string;
}
