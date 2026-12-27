import { Button } from "../../../../ui/button";
import { ButtonGroup } from "../../../../ui/button-group";
import { PAGE_SIZES } from "../../../query-bar/query-bar.constants";

import { QueryMenuTree } from "../../../query-menu-tree/query-menu-tree";
import { COUNT_FORMAT, PAGES_PER_BRANCH } from "../../query-pager.constants";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { ReactNode } from "react";
import { useMenuNodes } from "../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";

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
 * Renders a pager's menu: the page sizes, then every page, searchable, in branches when many.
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
  const { toSingle } = useMenuNodes();

  // 🏗 Setup
  const items = toItems({ page, size, total: total ?? 0 });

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
          items={items}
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

// 🔏 Private Functions

/** Every page, or branches of them, since thousands of rows freeze a browser. */
function toItems({
  page,
  size,
  total,
}: Readonly<{ page: number; size: number; total: number }>): QueryMenuNode[] {
  const pages: QueryMenuNode[] = [];

  for (let first = 1; first <= total; first += size) {
    pages.push({
      label: toLabel(first, Math.min(first + size - 1, total)),
      value: String(pages.length + 1),
    });
  }

  if (pages.length <= PAGES_PER_BRANCH) {
    return pages;
  }

  const rows = size * PAGES_PER_BRANCH;

  const branches: QueryMenuNode[] = [];

  for (let at = 0; at < pages.length; at += PAGES_PER_BRANCH) {
    branches.push({
      children: pages.slice(at, at + PAGES_PER_BRANCH),
      defaultOpen: page > at && page <= at + PAGES_PER_BRANCH,
      label: toLabel(at * size + 1, Math.min(at * size + rows, total)),
      plain: true,
      value: `from-${String(at)}`,
    });
  }

  return branches;
}

/** The rows from one to another, as a menu says them. */
function toLabel(first: number, last: number): string {
  return `${COUNT_FORMAT.format(first)} to ${COUNT_FORMAT.format(last)}`;
}
