import {
  toPathKey,
  withOpen,
} from "../../../../../query-link/hooks/use-open-paths/use-open-paths.utilities";

import type {
  QueryHeading,
  QueryResultsShared,
} from "../../../../query-results.types";
import type { HeadingEntry } from "./heading-list.types";

// 🌎 Public Functions

/** Each heading with its path, whether it is open, and what toggles it. */
export function toHeadingEntries(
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

// 🔏 Private Functions
