import { useRouterState } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo } from "react";

import { useLookupHistory } from "../reader/hooks/use-lookup-history/use-lookup-history";

import { SearchBar } from "./components/search-bar/search-bar";
import { SearchLanding } from "./components/search-landing/search-landing";
import { SearchResults } from "./components/search-results/search-results";

import type {
  LexemeFormRow,
  LexemeResult,
} from "../lexeme-card/lexeme-card.types";
import type { SearchNavigate } from "./search-page.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties SearchPage accepts.
 */
export interface SearchPageProperties {
  className?: string;
  navigate: SearchNavigate;
  query: string;
  results: LexemeResult[];
}

// 🧩 Component

/**
 * The search page: a search bar over either the landing logo or the results.
 */
export function SearchPage(
  properties: Readonly<SearchPageProperties>,
): ReactNode {
  const { className, navigate, query, results } = properties;

  // 🪝 Hooks
  const { recordSearch } = useLookupHistory();
  const isLoading = useRouterState({
    select: (state: { isLoading: boolean }) => state.isLoading,
  });
  const formsByLexeme = useMemo(
    () =>
      new Map(
        results.map((result) => [result.id, result.forms ?? []] as const),
      ),
    [results],
  );

  // 🏗 Setup

  // 💪 Handlers
  const handleSearch = useCallback(
    (nextQuery: string): void => {
      void navigate({
        replace: true,
        search: nextQuery === "" ? {} : { query: nextQuery },
      });
    },
    [navigate],
  );
  const handleLoadForms = useCallback(
    async (lexemeId: string): Promise<LexemeFormRow[]> =>
      await Promise.resolve(formsByLexeme.get(lexemeId) ?? []),
    [formsByLexeme],
  );

  // ♻️ Lifecycle
  useEffect(() => {
    if (query !== "") {
      recordSearch(query);
    }
  }, [query, recordSearch]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="search-page"
    >
      <div
        className={`space-y-4 ${query === "" ? "flex min-h-[calc(100svh-2rem)] flex-col" : ""}`}
      >
        <SearchBar
          initialQuery={query}
          isLoading={isLoading}
          onSearch={handleSearch}
        />
        {query === "" ? (
          <SearchLanding className="flex flex-1 items-center justify-center" />
        ) : (
          <SearchResults
            loadForms={handleLoadForms}
            query={query}
            results={results}
          />
        )}
      </div>
    </div>
  );
}
