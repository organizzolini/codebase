import { useRef as useReference, useState } from "react";

import type {
  UseKeptHeightParameters,
  UseKeptHeightResult,
} from "./use-kept-height.types";

// 🧩 Hook

/**
 * Keeps the height a heading's page had, so that turning from it does not move its pager.
 */
export function useKeptHeight(
  parameters: Readonly<UseKeptHeightParameters>,
): UseKeptHeightResult {
  const { layout, onTurn, page, pathKey } = parameters;

  // 🪝 Hooks
  const end = useReference<HTMLDivElement & HTMLTableRowElement>(null);
  const [kept, setKept] = useState<{ height: number; page: number }>();

  // 🏗 Setup
  const height = kept?.page === page ? kept.height : 0;

  // 💪 Handlers
  const turn = (pagination: { page: number; size: number }): void => {
    const footer = end.current;
    if (footer !== null) {
      const measured =
        layout === "table"
          ? toRowsHeight(footer, pathKey)
          : // The entries are all a card level draws before its footer.
            footer.previousElementSibling?.getBoundingClientRect().height;

      // A page turned from before it is read has no entries, so its own is held.
      setKept({ height: measured ?? height, page: pagination.page });
    }
    onTurn(pagination);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { end, height, turn };
}

// 🔏 Private Functions

/** How tall the rows between a level's heading row and its footer row are. */
function toRowsHeight(footer: Element, pathKey: string): number {
  let height = 0;
  let row = footer.previousElementSibling;

  while (
    row instanceof HTMLElement &&
    row.querySelector<HTMLElement>("[data-heading-path]")?.dataset[
      "headingPath"
    ] !== pathKey
  ) {
    height += row.offsetHeight;
    row = row.previousElementSibling;
  }

  return height;
}
