import { useMemo } from "react";

import {
  EVENT_COUNT_FORMAT,
  EVENT_COUNT_NOUNS,
} from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.constants";

import { useGroupCandidates } from "./hooks/use-group-candidates/use-group-candidates";
import { useListedRows } from "./hooks/use-listed-rows/use-listed-rows";

import type { OfferedValue } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseGroupRowsResult } from "./use-group-rows.types";

// 🧩 Hook

/**
 * Describes, nests and picks the rows of the group menu.
 */
export function useGroupRows(): UseGroupRowsResult {
  // 🪝 Hooks
  const { dropListedRows, isOfferedRow, nestTagItems } = useListedRows();

  const { pickCandidates, toFieldItem, toTagItemRows } = useGroupCandidates();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** What each offered tag says beneath its name: its note. */
    const describeTagItems = (offered: readonly OfferedValue[]): string[] => {
      const descriptions: string[] = [];

      for (const { value } of offered) {
        const parents: string[] = [];

        for (const path of value.alsoUnder ?? []) {
          parents.push(path.split(" / ").at(-1) ?? path);
        }

        descriptions.push(
          [
            ...(typeof value.note === "string" ? [value.note] : []),
            `${String(value.count)} ${EVENT_COUNT_NOUNS[EVENT_COUNT_FORMAT.select(value.count)]}`,
            ...(parents.length === 0 ? [] : [`also ${parents.join(", ")}`]),
          ].join(" · "),
        );
      }

      return descriptions;
    };

    return {
      describeTagItems,
      dropListedRows,
      isOfferedRow,
      nestTagItems,
      pickCandidates,
      toFieldItem,
      toTagItemRows,
    };
  }, [
    toTagItemRows,
    toFieldItem,
    pickCandidates,
    nestTagItems,
    isOfferedRow,
    dropListedRows,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
