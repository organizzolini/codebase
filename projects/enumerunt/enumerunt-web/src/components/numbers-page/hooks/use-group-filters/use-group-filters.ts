import { useCallback, useMemo, useState } from "react";

import { LevelDocument } from "../../../../graphql/generated/operations";
import { queryApi } from "../../numbers-page.utilities";

import type { UseGroupFiltersResult } from "./use-group-filters.types";
import type { QueryCatalog, QueryCatalogOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Adds to a catalog the filters of each group the filter menu asks for.
 */
export function useGroupFilters(catalog: QueryCatalog): UseGroupFiltersResult {
  // 🪝 Hooks
  const [filters, setFilters] = useState<
    Record<string, readonly QueryCatalogOption[]>
  >({});

  // 🏗 Setup
  const filled = useMemo(
    () => ({
      ...catalog,
      groups: catalog.groups.map((group) => {
        const loaded = filters[group.slug];

        return loaded === undefined ? group : { ...group, filters: loaded };
      }),
    }),
    [catalog, filters],
  );

  // 💪 Handlers
  const loadFilters = useCallback((group: string): void => {
    const remember = (loaded: readonly QueryCatalogOption[]): void => {
      setFilters((current) => ({ ...current, [group]: loaded }));
    };

    // shortcut: a group whose read fails offers no filters, and is not asked again; retry when the menu can show an error.
    queryApi(LevelDocument, {
      query: {
        grouping: { levels: [group] },
        pagination: { page: 1, size: 100 },
      },
    }).then(
      ({ level }) => {
        remember(
          level.headings.map((heading) => ({
            name: heading.name,
            note: heading.note ?? undefined,
            slug: heading.filter.slice(group.length + 1),
          })),
        );
      },
      () => {
        remember([]);
      },
    );
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { catalog: filled, loadFilters };
}
