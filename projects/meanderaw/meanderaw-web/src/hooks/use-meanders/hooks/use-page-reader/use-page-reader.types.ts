import type { MeandersPage } from "../../../../components/gallery/meander-gallery/meanders-api.types";
import type {
  PageWindow,
  PagingQuery,
  PagingState,
} from "../../use-meanders.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/**
 * Reads a page of meanders and keeps it.
 */
export interface UsePageReaderResult {
  /**
   * Reads a page past the offset its number makes and keeps it.
   */
  readPage: (
    request: Readonly<{
      fallback: PageWindow;
      first: MeandersPage;
      page: number;
      query: Readonly<PagingQuery>;
      setState: (update: (previous: PagingState) => PagingState) => void;
      showing: Readonly<ReferenceObject<MeandersPage | undefined>>;
      target: PageWindow;
    }>,
  ) => Promise<void>;
  // TODO: Declare what the hook returns.
}
