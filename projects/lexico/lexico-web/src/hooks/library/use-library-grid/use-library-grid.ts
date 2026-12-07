import { useMemo } from "react";

import { useLibraryGroup } from "../use-library-group/use-library-group";

import type {
  LibraryAuthorRow,
  LibrarySection,
} from "../../../components/library/library-grid/library-grid.types";
import type { LibraryGroupField } from "../../../graphql/generated/operations";
import type { UseLibraryGridResult } from "./use-library-grid.types";

// 🧩 Hook

/**
 * Divides the library's authors into headed sections.
 */
export function useLibraryGrid(): UseLibraryGridResult {
  // 🪝 Hooks
  const { groupHeading } = useLibraryGroup();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The authors in runs sharing a heading, one section each. */
    const sectionsOf = (
      authors: readonly LibraryAuthorRow[],
      groups: readonly LibraryGroupField[],
    ): LibrarySection[] => {
      const sections: LibrarySection[] = [];

      for (const row of authors) {
        const heading = groupHeading(row, groups);
        const last = sections.at(-1);

        if (last?.heading === heading) {
          last.rows.push(row);
        } else {
          sections.push({ heading, rows: [row] });
        }
      }

      return sections;
    };

    return { sectionsOf };
  }, [groupHeading]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
