import { Masonry } from "../../../masonry/masonry";
import { MeanderCard } from "../../../meander-card/meander-card";

import { HEADINGS } from "./grouped-item.constants";

import type { GalleryCharacteristic } from "../../../../../gallery-controls/hooks/use-meanders/use-meanders.types";
import type { GroupedItem as GroupedRow } from "../../grouped-gallery.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The row, the catalog, its columns, and repeats.
 */
export interface GroupedItemProperties {
  /** Characteristics the page is grouped, sorted or filtered by. */
  activeKeys: readonly string[];
  catalog: readonly GalleryCharacteristic[];
  className?: string;
  columns: number;
  item: GroupedRow;
  repeats: number;
}

// 🧩 Component

/**
 * Renders one row of the grouped list: a header, or cards.
 */
export function GroupedItem(
  properties: Readonly<GroupedItemProperties>,
): ReactNode {
  const { activeKeys, catalog, className, columns, item, repeats } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // The level sets the heading's rank, below the page's own heading.
  const Heading =
    HEADINGS[Math.min(item.kind === "header" ? item.depth : 0, 4)] ?? "h2";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="grouped-item"
    >
      {item.kind === "header" ? (
        <Heading
          className="flex items-baseline justify-between gap-3 border-b border-(--line) pb-1 text-base"
          data-testid="group-header"
          style={{ paddingLeft: `${String(item.depth * 16)}px` }}
        >
          <span>
            {item.label}
            {item.isContinued ? (
              <span className="text-sm text-(--ink-muted)"> (continued)</span>
            ) : null}
          </span>
          <span
            className="text-sm text-(--ink-muted)"
            data-testid="group-count"
          >
            {item.count.toLocaleString("en-US")}
          </span>
        </Heading>
      ) : (
        <Masonry columns={columns}>
          {item.meanders.map((meander) => (
            <MeanderCard
              key={meander.id}
              activeKeys={activeKeys}
              catalog={catalog}
              meander={meander}
              repeats={repeats}
            />
          ))}
        </Masonry>
      )}
    </div>
  );
}
