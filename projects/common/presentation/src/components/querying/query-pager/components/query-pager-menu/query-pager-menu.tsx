import { Button } from "../../../../ui/button";
import { ButtonGroup } from "../../../../ui/button-group";
import { PAGE_SIZES } from "../../../query-bar/query-bar.constants";
import { toSingle } from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryMenuTree } from "../../../query-menu-tree/query-menu-tree";
import { COUNT_FORMAT } from "../../query-pager.constants";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The page shown, the rows there are, and how to move. */
export interface QueryPagerMenuProperties {
  className?: string | undefined;
  onChange: (pagination: { page: number; size: number }) => void;
  /**
   * Closes what holds the menu.
   */
  onClose: () => void;
  page: number;
  size: number;
  /** The page sizes offered. */
  sizes?: readonly number[] | undefined;
  title: string;
  total: number | undefined;
}

// 🧩 Component

/**
 * Renders a pager's menu: the page sizes as joined buttons, then every page by the rows it holds, searchable.
 */
export function QueryPagerMenu(
  properties: Readonly<QueryPagerMenuProperties>,
): ReactNode {
  const {
    className,
    onChange,
    onClose,
    page,
    size,
    sizes = PAGE_SIZES,
    title,
    total,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const pages: QueryMenuNode[] = [];

  for (let first = 1; first <= (total ?? 0); first += size) {
    const last = Math.min(first + size - 1, total ?? 0);

    pages.push({
      label: `${COUNT_FORMAT.format(first)} to ${COUNT_FORMAT.format(last)}`,
      value: String(pages.length + 1),
    });
  }

  // 💪 Handlers
  const goTo = (next: { page: number; size: number }): void => {
    onClose();

    if (next.page !== page || next.size !== size) {
      onChange(next);
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-pager-menu"
    >
      <div className="border-b p-2">
        <ButtonGroup aria-label="Rows per page">
          {sizes.map((rows) => (
            <Button
              key={rows}
              aria-pressed={rows === size}
              onClick={() => {
                // Another size starts over, since it cuts the pages anew.
                goTo(rows === size ? { page, size } : { page: 1, size: rows });
              }}
              size="sm"
              variant={rows === size ? "default" : "outline"}
            >
              {rows}
            </Button>
          ))}
        </ButtonGroup>
      </div>
      {total === undefined ? null : (
        <QueryMenuTree
          items={pages}
          label={`Search ${title} pages`}
          multiple={false}
          onValueChange={toSingle((next) => {
            goTo({ page: Number(next), size });
          })}
          value={[String(page)]}
        />
      )}
    </div>
  );
}
