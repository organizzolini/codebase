import { cn } from "cn";

import { COUNT_FORMAT } from "../../../../../../../query-pager/query-pager.constants";

import type { AttributeRowModel } from "../../../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const BADGE =
  "bg-muted text-muted-foreground shrink-0 rounded px-1 text-xs tabular-nums";

// 🔖 Type

/** The row, and the id it is described by. */
export interface RowFactsProperties {
  className?: string | undefined;
  id?: string | undefined;
  row: AttributeRowModel;
}

// 🧩 Component

/**
 * Renders a row's count, what is picked beneath and its place in the order.
 */
export function RowFacts(properties: Readonly<RowFactsProperties>): ReactNode {
  const { className, id, row } = properties;
  const { attribute, beneath, place } = row;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <span
      className={cn("flex shrink-0 items-center gap-1", className)}
      data-testid="row-facts"
      id={id}
    >
      {typeof attribute.count === "number" ? (
        <span className="text-muted-foreground text-xs tabular-nums">
          {COUNT_FORMAT.format(attribute.count)}
        </span>
      ) : null}
      {beneath === undefined ? null : <span className={BADGE}>{beneath}</span>}
      {place === undefined ? null : (
        <span
          data-place=""
          className={BADGE}
        >
          <span className="sr-only">Place </span>
          {place}
        </span>
      )}
    </span>
  );
}
