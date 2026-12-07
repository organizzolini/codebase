import type { MeandersPage } from "../../../../components/gallery/meander-gallery/meanders-api.types";
import type { PageWindow, PagingState } from "../../use-meanders.types";

// 🏷️ Types

/**
 * Reads the window showing out of the paging state.
 */
export interface UsePagingStateResult {
  /**
   * Reads the window showing out of the state.
   */
  resolvePaging: (
    first: MeandersPage,
    state: PagingState,
    size: number,
  ) => {
    isLoading: boolean;
    meanders: MeandersPage["edges"][number]["node"][];
    pageCount: number;
    pages: Readonly<Record<number, MeandersPage>>;
    range: PageWindow;
  };
  // TODO: Declare what the hook returns.
}
