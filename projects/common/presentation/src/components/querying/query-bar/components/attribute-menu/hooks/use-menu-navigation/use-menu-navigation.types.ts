import type {
  AttributeIndex,
  AttributeRowActions,
  AttributeRowModel,
  AttributeStrip,
} from "../../attribute-menu.types";
import type { KeyboardEvent, RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** A column to focus once drawn. */
export interface ColumnFocus {
  /** Only if the focus was dropped to the page. */
  ifLost?: boolean;
  level: number;
}

/** What a menu starts open on, and who is told of it. */
export interface UseMenuNavigationOptions {
  index: AttributeIndex;
  onClose?: (() => void) | undefined;
  onOpen: ((slug: string) => void) | undefined;
  opensOn: string | undefined;
  strip: AttributeStrip;
}

/** Where a menu is: what is open, what is searched and highlighted. */
export interface UseMenuNavigationResult {
  actions: Pick<AttributeRowActions, "onBack" | "onLost">;
  focus: (request: ColumnFocus) => void;
  highlighted: number;
  /** Starts the ids of the search's matches. */
  idPrefix: string;
  /** The open root, then the open attribute. */
  open: readonly string[];
  /** The focus to move once the next drawing is on the page. */
  pending: ReferenceObject<ColumnFocus | null>;
  rootReference: ReferenceObject<HTMLDivElement | null>;
  search: string;
  /** Arrows and Enter in the search box, over its matches' row ids. */
  searchKeys: (
    event: KeyboardEvent<HTMLInputElement>,
    ids: readonly string[],
  ) => void;
  setSearch: (search: string) => void;
  /** Opens a row, leaving any search, and with `byKey` moves into it. */
  show: (row: AttributeRowModel, byKey: boolean) => void;
}
