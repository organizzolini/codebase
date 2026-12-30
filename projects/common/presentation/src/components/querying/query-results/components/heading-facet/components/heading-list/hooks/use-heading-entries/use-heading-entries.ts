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
 * Lists the headings a facet draws.
 */
export function useHeadingEntries(): UseHeadingEntriesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // ♻️ Lifecycle

  // 🎁 Result
  return { toHeadingEntries };
}

// 🔏 Private Functions

/** Each heading with its path, whether it is open, and what toggles it. */
function toHeadingEntries(
  headings: readonly QueryHeading[] | undefined,
  {
    onChange,
    path,
    value,
  }: Pick<QueryResultsShared<never>, "onChange" | "value"> & {
    path: readonly string[];
  },
  withOpen: UseQuerySlicesResult["withOpen"],
): HeadingEntry[] {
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
