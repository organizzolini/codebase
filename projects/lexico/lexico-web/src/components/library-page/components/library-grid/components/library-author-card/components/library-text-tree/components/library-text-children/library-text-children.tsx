import {
  useCallback,
  useEffect,
  useRef as useReference,
  useState,
} from "react";

import { Button } from "@codebase/presentation";

import { useLibraryTextTree } from "../../hooks/use-library-text-tree/use-library-text-tree";
import { useLibraryTexts } from "../../hooks/use-library-texts/use-library-texts";

import type { LibraryTextRow } from "../../../../../../../../library-page.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LibraryTextChildren component.
 */
export interface LibraryTextChildrenProperties {
  /** How many children the API counted, so the tree can say what it has loaded. */
  childCount: number;
  className?: string;
  parentTextId: string;
  /** Draws the loaded children, so this file never imports the tree that renders it. */
  renderLevel: (rows: readonly LibraryTextRow[]) => ReactNode;
  search: string;
}

// 🧩 Component

/**
 * The children of one Text, fetched a page at a time as the Text opens, with
 * a button for the next page when it holds more than one page.
 */
export function LibraryTextChildren(
  properties: Readonly<LibraryTextChildrenProperties>,
): ReactNode {
  const { childCount, className, parentTextId, renderLevel, search } =
    properties;

  // 🪝 Hooks
  const { getLibraryChildren } = useLibraryTexts();
  const { mergeRows } = useLibraryTextTree();

  const [rows, setRows] = useState<LibraryTextRow[]>([]);
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const leaving = useReference<AbortController>(null);

  // 🏗 Setup
  const hasMore = rows.length < childCount && page > 0;

  // 💪 Handlers
  const handleLoad = useCallback(
    async (nextPage: number): Promise<void> => {
      setIsLoading(true);
      setHasFailed(false);

      const signal = leaving.current?.signal;

      try {
        const loaded = await getLibraryChildren(
          { page: nextPage, parentTextId, search },
          signal,
        );
        setRows((current) => mergeRows(current, loaded.texts));
        setPage(nextPage);
        setIsLoading(false);
      } catch {
        if (signal?.aborted === true) return;

        setHasFailed(true);
        setIsLoading(false);
      }
    },
    [getLibraryChildren, leaving, mergeRows, parentTextId, search],
  );

  // ♻️ Lifecycle
  useEffect(() => {
    const controller = new AbortController();

    leaving.current = controller;
    void handleLoad(1);

    return (): void => {
      controller.abort();
    };
  }, [handleLoad, leaving]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="library-text-children"
    >
      {renderLevel(rows)}
      {isLoading ? (
        <p
          className="px-3 py-2 text-muted-foreground"
          role="status"
        >
          Loading
        </p>
      ) : null}
      {hasFailed ? (
        <p
          className="px-3 py-2"
          role="alert"
        >
          Could not load. Try again.
        </p>
      ) : null}
      {hasMore && !isLoading ? (
        <Button
          className="m-2"
          onClick={() => {
            void handleLoad(page + 1);
          }}
          size="sm"
          variant="outline"
        >
          Load more
        </Button>
      ) : null}
      {hasFailed && !isLoading ? (
        <Button
          className="m-2"
          onClick={() => {
            void handleLoad(page + 1);
          }}
          size="sm"
          variant="outline"
        >
          Retry
        </Button>
      ) : null}
    </div>
  );
}
