import { useQuery } from "@tanstack/react-query";

import { useMeanderDrawing } from "../../../../hooks/use-meander-drawing/use-meander-drawing";
import { useMeandersReads } from "../../../../hooks/use-meanders-reads/use-meanders-reads";

import type { QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the MeanderSample component.
 */
export interface MeanderSampleProperties {
  className?: string;
  /** The slugs of the headings down to the one it is of. */
  path: readonly string[];
  query: QueryState;
}

// 🧩 Component

/**
 * Renders the first meander a heading holds as a small picture of them all, blank until it is read.
 */
export function MeanderSample(
  properties: Readonly<MeanderSampleProperties>,
): ReactNode {
  const { className = "shrink-0", path, query } = properties;
  const { filtering, grouping, sorting } = query;

  // 🪝 Hooks
  // Only what decides which meander is first, so opening a heading asks nothing.
  const first: QueryState = {
    display: [],
    filtering,
    grouping,
    layout: "list",
    pagination: { page: 1, size: 1 },
    sorting,
  };

  const { readRows } = useMeandersReads();
  const { data } = useQuery({
    queryFn: async ({ signal }) => readRows(first, path, { signal }),
    queryKey: ["samples", first, path],
  });
  const meander = data?.rows[0];
  const { columns, repeats, rows } = meander ?? {
    columns: 1,
    repeats: 1,
    rows: 1,
  };
  const { height, source, width } = useMeanderDrawing(
    { columns, repeats, svg: meander?.svg ?? "" },
    // Enough to run past the box's end, which is three times its height.
    Math.ceil((3 * (rows + 2)) / (columns * repeats)),
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="meander-sample"
    >
      <span className="block h-10 w-28 overflow-hidden rounded-md border border-(--line) bg-(--drawing-panel) py-0.5">
        {meander ? (
          <img
            alt=""
            className="h-full w-auto max-w-none"
            decoding="async"
            height={height}
            src={source}
            width={width}
          />
        ) : null}
      </span>
    </div>
  );
}
