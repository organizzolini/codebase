import { FilterTagEditor } from "../../../../controls/filter-tag-editor/filter-tag-editor";

import {
  DATE_RANGE_EDITOR,
  TAG_OPTIONS_EDITOR,
} from "./components/event-filter-model/event-filters.constants";
import { FilterDateRangeEditor } from "./components/filter-date-range-editor/filter-date-range-editor";

import type { FilterEditorRegistry } from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

export const TITLE = "Filter";

export const EDITORS: FilterEditorRegistry = {
  [DATE_RANGE_EDITOR]: FilterDateRangeEditor,
  [TAG_OPTIONS_EDITOR]: FilterTagEditor,
};

export const TABLET_QUERY = "(min-width: 768px)";

/**
 * Joins Filter to its chips: square right, raised on focus.
 */
export const FILTERS_BUTTON_CLASS_NAME =
  "focus-visible:relative focus-visible:z-10";

/**
 * Square right edge for the Filter button when chips follow it.
 */
export const JOINED_BUTTON_CLASS_NAME =
  "in-data-[slot=button-group]:rounded-r-none";
