import type { GetLibraryInput } from "../../../../../../../../library-page.types";
import type { LibraryTextsPage } from "../../library-text-tree.types";

// 🏷️ Types

/** The library's text reads. */
export interface UseLibraryTextsResult {
  /** Get library children. */
  getLibraryChildren: (
    input: Readonly<{ page: number; parentTextId: string; search: string }>,
    signal?: AbortSignal,
  ) => Promise<LibraryTextsPage>;
  /** Get library works. */
  getLibraryWorks: (
    input: Readonly<GetLibraryInput & { authorId: string }>,
    signal?: AbortSignal,
  ) => Promise<LibraryTextsPage>;
}
