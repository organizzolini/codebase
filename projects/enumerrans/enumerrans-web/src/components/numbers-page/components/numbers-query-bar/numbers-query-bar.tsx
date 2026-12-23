import { QueryBar } from "@codebase/presentation";

import {
  fromStripQuery,
  toStripCatalog,
  toStripQuery,
} from "./numbers-query-bar.utilities";

import type { NumbersCatalog, NumbersState } from "../../numbers-page.types";
import type { QueryBarProperties, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersQueryBar component.
 */
export interface NumbersQueryBarProperties extends Omit<
  QueryBarProperties,
  "catalog" | "onChange" | "value"
> {
  catalog: NumbersCatalog;
  className?: string;
  onChange: (next: NumbersState) => void;
  value: NumbersState;
}

// 🧩 Component

/**
 * Renders the shared query bar, its one selection over the link's three lists.
 */
export function NumbersQueryBar(
  properties: Readonly<NumbersQueryBarProperties>,
): ReactNode {
  const {
    catalog,
    className = "contents",
    onChange,
    value,
    ...rest
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const drawn = toStripQuery(value);

  // 💪 Handlers
  const handleChange = (next: QueryState): void => {
    onChange(fromStripQuery(next, drawn, value));
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="numbers-query-bar"
    >
      <QueryBar
        {...rest}
        catalog={toStripCatalog(catalog)}
        onChange={handleChange}
        value={drawn}
      />
    </div>
  );
}
