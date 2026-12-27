import type {
  AttributeIndex,
  AttributeStrip,
} from "../../../../attribute-menu.types";
import type { ColumnFocus } from "../../use-menu-navigation.types";

// 🏷️ Types

/** Focus between the columns. */
export interface UseColumnFocusResult {
  focusColumn: (root: HTMLElement | null, options1: ColumnFocus) => void;
  leaveOnKey: (
    root: HTMLElement | null,
    event: KeyboardEvent,
    onClose: (() => void) | undefined,
  ) => void;
  toOpenPath: (
    options: AttributeIndex,
    strip: AttributeStrip,
    field?: string,
  ) => string[];
  toSelector: (id: string | undefined) => string;
}
