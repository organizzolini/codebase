import { useTagOption } from "../use-tag-option/use-tag-option";

import type {
  TagCheckState,
  TagTreeRow,
} from "../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { BoxState } from "../../../components/controls/state-box/state-box.types";
import type {
  AlsoUnder,
  UseFilterTagEditorResult,
} from "./use-filter-tag-editor.types";
import type { FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Describes a tag's row in the picker: where else it sits, what its handle does, and the state its box shows.
 */
export function useFilterTagEditor(): UseFilterTagEditorResult {
  // 🪝 Hooks
  const { readAlsoUnder } = useTagOption();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * A short "also Benefic" and a title of full paths for a tag under several parents; none otherwise.
   */
  function describeAlsoUnder(item: FilterOption): AlsoUnder | undefined {
    const paths = readAlsoUnder(item);

    if (paths.length === 0) {
      return undefined;
    }

    return {
      text: `also ${paths.map((path) => path.split(" / ").at(-1) ?? path).join(", ")}`,
      title: `Also under ${paths.join(", ")}`,
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { describeAlsoUnder, describeHandle, toBoxState };
}

// 🔏 Private Functions

/**
 * What a row's handle does, as its accessible name: collapse the row when open, expand it when closed.
 */
function describeHandle(row: TagTreeRow): string {
  return `${row.isExpanded ? "Collapse" : "Expand"} ${row.name}`;
}

/**
 * The shared box's state for a row's check state: partly ticked is a dash.
 */
function toBoxState(state: TagCheckState): BoxState {
  if (state === "partial") {
    return "indeterminate";
  }

  return state;
}
