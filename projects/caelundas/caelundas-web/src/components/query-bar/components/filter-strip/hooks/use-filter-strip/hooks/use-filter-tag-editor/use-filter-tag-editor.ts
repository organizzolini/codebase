import { useTagOption } from "../../../../../../../layouts/hooks/use-calendar-colorings/hooks/use-calendar-color-schemes/hooks/use-tag-option/use-tag-option";

import type { EventFilterOption } from "../../../../components/event-filter-model/event-filters.types";
import type {
  AlsoUnder,
  UseFilterTagEditorResult,
} from "./use-filter-tag-editor.types";

// 🧩 Hook

/**
 * Describes where else a tag under several parents sits.
 */
export function useFilterTagEditor(): UseFilterTagEditorResult {
  // 🪝 Hooks
  const { readAlsoUnder } = useTagOption();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * A short "also Benefic" and a title of full paths for a tag under several parents; none otherwise.
   */
  function describeAlsoUnder(item: EventFilterOption): AlsoUnder | undefined {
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
  return { describeAlsoUnder };
}
