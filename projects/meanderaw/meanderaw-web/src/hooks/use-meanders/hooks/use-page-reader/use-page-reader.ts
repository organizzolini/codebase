import { useMemo } from "react";

import { findMeanders } from "../../../../components/gallery/meander-gallery/meanders-api.utilities";

import type { MeandersPage } from "../../../../components/gallery/meander-gallery/meanders-api.types";
import type {
  PageWindow,
  PagingQuery,
  PagingState,
} from "../../use-meanders.types";
import type { UsePageReaderResult } from "./use-page-reader.types";
import type { RefObject as ReferenceObject } from "react";

// 🧩 Hook

/**
 * Reads a page of meanders and keeps it.
 */
export function usePageReader(): UsePageReaderResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Reads a page past the offset its number makes and keeps it; a failed read keeps its error and steps back.
     */
    const readPage = async (
      request: Readonly<{
        fallback: PageWindow;
        first: MeandersPage;
        page: number;
        query: Readonly<PagingQuery>;
        setState: (update: (previous: PagingState) => PagingState) => void;
        showing: Readonly<ReferenceObject<MeandersPage | undefined>>;
        target: PageWindow;
      }>,
    ): Promise<void> => {
      const { fallback, first, page, query, setState, showing, target } =
        request;

      return findMeanders({
        filter: query.filter,
        first: query.size,
        offset: (page - 1) * query.size,
        repeats: query.repeats,
        sort: query.sort === undefined ? undefined : [...query.sort],
      })
        .then((read) => {
          if (showing.current === first) {
            setState((previous) => ({
              ...previous,
              pages: { ...previous.pages, [page]: read },
            }));
          }
        })
        .catch((error: unknown) => {
          if (showing.current === first) {
            setState((previous) => ({
              ...previous,
              failure: { error, range: target },
              // Steps back only if the window failing is still the one showing.
              range:
                previous.range.first === target.first &&
                previous.range.last === target.last
                  ? fallback
                  : previous.range,
            }));
          }
        });
    };

    return { readPage };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
