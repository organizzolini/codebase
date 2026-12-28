import type {
  AttributeRowModel,
  AttributeView,
} from "../../../../attribute-menu.types";
import type { KeyboardEvent, MouseEvent } from "react";

// 🏷️ Types

/** An attribute menu's rows. */
export interface UseAttributeRowsResult {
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
