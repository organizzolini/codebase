import { useEffect } from "react";

import { NumbersDocument } from "../../../../graphql/generated/operations";
import { useApiRead } from "../../hooks/use-api-read/use-api-read";
import { useLevelPage } from "../../hooks/use-level-page/use-level-page";
import { toApiQuery } from "../../numbers-page.utilities";
import { LevelFooter } from "../level-footer/level-footer";

import { NumbersList } from "./components/numbers-list/numbers-list";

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
    layout,
    onChange,
    onTotal,
    path,
    title = "",
    value,
  } = properties;

  // 🪝 Hooks
  const { query } = useLevelPage(value, path);
  const { data, error } = useApiRead(NumbersDocument, {
    query: toApiQuery(query, path),
  });
  const total = data?.numbers.pageInfo.total;

  // 🏗 Setup
  const numbers =
    data === undefined ? null : (
      <NumbersList
        fields={catalog.fields}
        layout={layout}
        path={path}
        rows={data.numbers.numbers}
        selecting={value.selecting}
        tags={catalog.tags}
      />
    );
  const footer = (
    <LevelFooter
      error={error}
      layout={layout}
      onChange={onChange}
      path={path}
      title={title}
      total={total}
      value={value}
    />
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (total !== undefined) onTotal?.(total);
  }, [onTotal, total]);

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
