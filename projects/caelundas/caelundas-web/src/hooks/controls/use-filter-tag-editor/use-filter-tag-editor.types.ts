import type {
  TagCheckState,
  TagTreeRow,
} from "../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { BoxState } from "../../../components/controls/state-box/state-box.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * A tag under several parents: a note and a title.
 */
export interface AlsoUnder {
  /**
   * The short note, such as "also Benefic".
   */
  text: string;
  /**
   * The full paths, for the note's title.
   */
  title: string;
}

/**
 * What a tag's row needs to describe itself.
 */
export interface UseFilterTagEditorResult {
  /**
   * Describes where else a tag under several parents sits; none otherwise.
   */
  describeAlsoUnder: (item: FilterOption) => AlsoUnder | undefined;
  /**
   * Names what a row's handle does: collapse when open, expand when closed.
   */
  describeHandle: (row: TagTreeRow) => string;
  /**
   * Reads the shared box's state for a row's check state.
   */
  toBoxState: (state: TagCheckState) => BoxState;
}
