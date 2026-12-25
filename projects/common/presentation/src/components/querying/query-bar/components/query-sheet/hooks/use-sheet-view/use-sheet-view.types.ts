import type { QuerySheetView } from "../../query-sheet.types";

// 🏷️ Types

/** What the sheet shows, the "or" it edits, and how to turn. */
export interface UseSheetViewResult {
  either: string | undefined;
  setView: (view: QuerySheetView | undefined) => void;
  view: QuerySheetView | undefined;
}
