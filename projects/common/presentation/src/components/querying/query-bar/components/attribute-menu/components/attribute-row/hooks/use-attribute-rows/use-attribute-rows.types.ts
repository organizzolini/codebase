import type {
  QueryCatalogLimits,
  QueryState,
} from "../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeIndex,
  AttributeRowModel,
  AttributeStrip,
  AttributeView,
} from "../../../../attribute-menu.types";
import type { KeyboardEvent, MouseEvent } from "react";

// 🏷️ Types

/** An attribute menu's rows. */
export interface UseAttributeRowsResult {
  toCaps: (
    limits: QueryCatalogLimits | undefined,
    strip: AttributeStrip,
  ) => { maximum: number | undefined; reach: number | undefined };
  toOverReason: (
    options: {
      index: AttributeIndex;
      maximum?: number | undefined;
      query: QueryState;
      /** The most attributes a sorting reaches, its roots expanded. */
      reach?: number | undefined;
      strip: AttributeStrip;
    },
    next: QueryState,
    options2: readonly [number, number],
  ) => string | undefined;
  toReferences: (
    options: Attribute,
  ) => { href: string; label: string; spoken: string }[];
  toRowHandlers: (options: {
    canTick: boolean;
    onKeyDown: ((event: KeyboardEvent<HTMLDivElement>) => void) | undefined;
    /** Given by a row that opens. */
    onOpen: ((byKey: boolean) => void) | undefined;
    onTick: () => void;
  }) => {
    handleClick: (event: MouseEvent<HTMLDivElement>) => void;
    handleKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  };
  toRows: (
    view: AttributeView,
    nodes: readonly { path: readonly string[]; trail?: string }[],
    open: readonly string[],
  ) => AttributeRowModel[];
}
