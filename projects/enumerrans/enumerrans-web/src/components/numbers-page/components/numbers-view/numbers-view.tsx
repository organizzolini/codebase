import { toColumns } from "../../numbers-page.utilities";
import { LevelFooter } from "../level-footer/level-footer";

import { NumbersEntries } from "./components/numbers-entries/numbers-entries";
import { useNumbers } from "./hooks/use-numbers/use-numbers";

import type { NavigationOptions } from "../../numbers-page.types";
import type { QueryCatalog, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersView component.
 */
export interface NumbersViewProperties {
  catalog: QueryCatalog;
  className?: string;
  /** True while a level above awaits its page. */
  isBusy?: boolean;
  /** Whether numbers are table rows or cards. */
  layout: "list" | "table";
  onChange: (next: QueryState, options?: NavigationOptions) => void;
  /** Told the total once read, for the query bar's page strip. */
  onTotal?: (total: number) => void;
  /** The slugs of the headings opened to reach these numbers. */
  path: readonly string[];
  /** The name of the heading opened to reach these numbers. */
  title?: string;
  value: QueryState;
}

// 🧩 Component

/**
 * Reads the numbers at a path, and draws them as table rows or cards.
 */
export function NumbersView(
  properties: Readonly<NumbersViewProperties>,
): ReactNode {
  const {
    catalog,
    className = "flex flex-col gap-2",
    isBusy = false,
    layout,
    onChange,
    onTotal,
    path,
    title = "",
    value,
  } = properties;

  // 🪝 Hooks
  const { error, isLoading, retry, rows, total } = useNumbers({
    onTotal,
    path,
    value,
  });

  // 🏗 Setup
  const columns = value.selecting && toColumns(catalog, value.selecting);
  const numbers =
    rows === undefined ? null : (
      <NumbersEntries
        fields={catalog.attributes}
        isBusy={isBusy || isLoading}
        layout={layout}
        path={path}
        rows={rows}
        selecting={columns}
        tags={catalog.attributes}
      />
    );
  const footer = (
    <LevelFooter
      error={error}
      isGrouped={path.length > 0}
      layout={layout}
      onChange={onChange}
      onRetry={retry}
      path={path}
      selecting={columns}
      title={title}
      total={total}
      value={value}
    />
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  // 🏁 Early Returns
  if (layout === "table") {
    return (
      <>
        {numbers}
        {footer}
      </>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="numbers-view"
    >
      {numbers}
      {footer}
    </div>
  );
}
