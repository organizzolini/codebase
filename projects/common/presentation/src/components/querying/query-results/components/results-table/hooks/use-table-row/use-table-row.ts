import { useResultFormat } from "../../../../hooks/use-result-format/use-result-format";

import { PINNED_ROW_HEIGHT_REM } from "./use-table-row.constants";

import type {
  TableRowOptions,
  TableRowPlace,
  UseTableRowResult,
} from "./use-table-row.types";

// 🧩 Hook

/**
 * Places a table's rows: in by their depth, which a row header takes itself, and stuck when pinned.
 */
export function useTableRow(): UseTableRowResult {
  // 🪝 Hooks
  const { toIndent } = useResultFormat();

  // 🏗 Setup
  const placeRow = ({
    depth,
    indentStep,
    isPinned = false,
  }: Readonly<TableRowOptions>): TableRowPlace => {
    const className = "[&>th]:ps-(--query-indent)";
    const indent = { "--query-indent": toIndent(depth, indentStep) };

    return isPinned
      ? {
          className: `${className} sticky z-[5] hover:bg-transparent has-aria-expanded:bg-transparent`,
          "data-depth": depth,
          style: {
            ...indent,
            height: `${PINNED_ROW_HEIGHT_REM}rem`,
            top: `${depth * PINNED_ROW_HEIGHT_REM}rem`,
          },
        }
      : { className, "data-depth": undefined, style: indent };
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { placeRow };
}
