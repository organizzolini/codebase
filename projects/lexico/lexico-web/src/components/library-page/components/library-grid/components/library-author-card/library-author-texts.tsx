import { useEffect, useRef as useReference, useState } from "react";

import { Button } from "@codebase/presentation";

import { useLibraryTexts } from "./components/library-text-tree/hooks/use-library-texts/use-library-texts";
import { LibraryTextTree } from "./components/library-text-tree/library-text-tree";
import { LIBRARY_WORKS_PAGE_SIZE } from "./components/library-text-tree/library-text-tree.constants";

import type {
  LibraryAuthorRow,
  LibraryRequest,
  LibraryTextRow,
} from "../../../../library-page.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LibraryAuthorTexts component.
 */
export interface LibraryAuthorTextsProperties {
  className?: string;
  id: string;
  query: LibraryRequest;
  row: LibraryAuthorRow;
}

// 🧩 Component

/**
 * The works an expanded Author card lists as a hierarchy, with a button that
 * pages in the author's remaining works when the card holds only the first.
 */
export function LibraryAuthorTexts(
  properties: Readonly<LibraryAuthorTextsProperties>,
): ReactNode {
  const { className, id, query, row } = properties;

  // 🪝 Hooks
  const { getLibraryWorks } = useLibraryTexts();
  const [more, setMore] = useState<LibraryTextRow[]>([]);
  const [page, setPage] = useState(
    Math.max(1, Math.ceil(row.works.length / LIBRARY_WORKS_PAGE_SIZE)),
  );
  const [isLoading, setIsLoading] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const leaving = useReference<AbortController>(null);

  // 🏗 Setup
  const works = [...row.works, ...more];
  const isMatched = row.matches.length > 0;

  // 💪 Handlers
  const handleMore = async (): Promise<void> => {
    setIsLoading(true);
    setHasFailed(false);

    const signal = leaving.current?.signal;

    try {
      const loaded = await getLibraryWorks(
        { ...query, authorId: row.author.id, page: page + 1 },
        signal,
      );
      setMore((current) => [...current, ...loaded.texts]);
      setPage(page + 1);
      setIsLoading(false);
    } catch {
      if (signal?.aborted === true) return;

      setHasFailed(true);
      setIsLoading(false);
    }
  };

  // ♻️ Lifecycle
  useEffect(() => {
    const controller = new AbortController();

    leaving.current = controller;

    return (): void => {
      controller.abort();
    };
  }, [leaving]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="library-author-texts"
      id={id}
    >
      <LibraryTextTree
        className="-mx-4"
        depth={0}
        isAuthorMatched={isMatched}
        rows={works}
        search={query.search}
      />
      {hasFailed || row.workCount > works.length ? (
        <div className="space-y-3 pb-4">
          {hasFailed ? (
            <p role="alert">Could not load more works. Try again.</p>
          ) : null}
          {row.workCount > works.length ? (
            <Button
              disabled={isLoading}
              onClick={() => {
                void handleMore();
              }}
              size="sm"
              variant="outline"
            >
              {`Load more works (${String(row.workCount - works.length)} left)`}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
