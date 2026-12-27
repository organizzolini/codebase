import { useCallback } from "react";

import { useQuerySlices } from "../../../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { toPathKey } from "../../../../../../../query-link/query-link.utilities";

import type { UseQuerySlicesResult } from "../../../../../../../query-link/hooks/use-query-slices/use-query-slices.types";
import type {
  QueryHeading,
  QueryResultsShared,
} from "../../../../../../query-results.types";
import type { HeadingEntry } from "../../heading-list.types";
import type { UseHeadingEntriesResult } from "./use-heading-entries.types";

// 🧩 Hook

/**
 * Lists the headings a level draws.
 */
export function useHeadingEntries(): UseHeadingEntriesResult {
  // 🪝 Hooks
  const { withOpen } = useQuerySlices();

  // 🏗 Setup

  // 💪 Handlers
  const toHeadingEntries = useCallback(
    (
      headings: readonly QueryHeading[] | undefined,
      level: Pick<QueryResultsShared<never>, "onChange" | "value"> & {
        path: readonly string[];
      },
    ): HeadingEntry[] => toHeadingEntriesUsing(withOpen, headings, level),
    [withOpen],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toHeadingEntries };
}

// 🔏 Private Functions

/** Each heading with its path, whether it is open, and what toggles it. */
function toHeadingEntriesUsing(
  withOpen: UseQuerySlicesResult["withOpen"],
  headings: readonly QueryHeading[] | undefined,
  level: Pick<QueryResultsShared<never>, "onChange" | "value"> & {
    path: readonly string[];
  },
): HeadingEntry[] {
  const { onChange, path, value } = level;
  const entries: HeadingEntry[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const heading of headings ?? []) {
    const opened = [...path, heading.filter];

    entries.push({
      heading,
      isOpen: value.open?.[toPathKey(opened)] !== undefined,
      onOpenChange: (isOpen: boolean): void => {
        onChange(withOpen(value, opened, isOpen), {
          replace: true,
          resetScroll: false,
        });
      },
      path: opened,
    });
  }

  return entries;
}
