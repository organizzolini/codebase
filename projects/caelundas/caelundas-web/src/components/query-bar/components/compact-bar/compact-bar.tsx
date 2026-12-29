import { ArrangementSheet, ValuePanel } from "@codebase/presentation";

import { useLayoutNames } from "../../../layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names";
import { useLayoutQuery } from "../../hooks/use-layout-parameters/hooks/use-layout-query/use-layout-query";
import { DISPLAY_MENUS } from "../../query-string.constants";
import { SkyfieldStrips } from "../skyfield-strips/skyfield-strips";

import { useEventCount } from "./hooks/use-event-count/use-event-count";

import type { PageData } from "../../../calendar-frame/events-api.types";
import type { UseCalendarQueryResult } from "../../hooks/use-calendar-query/use-calendar-query.types";
import type { UseGroupCapabilitiesResult } from "../../hooks/use-group-capabilities/use-group-capabilities.types";
import type { LayoutName } from "../../hooks/use-layout-parameters/layout-names.types";
import type { UseSkyRowsResult } from "../../hooks/use-sky-rows/use-sky-rows.types";
import type {
  FilterDateRange,
  QueryCatalog,
  QueryState,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** What the sheet draws over, and where it sits. */
export interface CompactBarProperties {
  catalog: QueryCatalog;
  className?: string;
  /** The days the layout shows, drawn first in Filter. */
  date?: FilterDateRange | undefined;
  grouping: UseGroupCapabilitiesResult;
  layout: LayoutName;
  /** Told of each change, before it is written. */
  onFollow: (next: QueryState) => void;
  /** Where the table's page sits; no Page entry without it. */
  page?: null | PageData | undefined;
  query: Pick<
    UseCalendarQueryResult,
    "onChange" | "onPageChange" | "pagination" | "value"
  >;
  sky: UseSkyRowsResult;
  /** A phone's bar, or buttons beside a drawer. */
  variant: "bottom" | "side";
}

// 🧩 Component

/**
 * Renders the query bar as buttons and a sheet, for phones and Compact controls.
 */
export function CompactBar(
  properties: Readonly<CompactBarProperties>,
): ReactNode {
  const { catalog, className, date, grouping, layout } = properties;
  const { onFollow, page, query, sky, variant } = properties;

  // 🪝 Hooks
  const { onChange: onLayoutChange, value: link } = useLayoutQuery();
  const { showLabel } = useEventCount(link);
  const { readLayoutOption } = useLayoutNames();

  // 🏗 Setup
  const value = { ...query.value, pagination: query.pagination };
  const isPaged = layout === "table" && Boolean(page);
  const isSkyfield = layout === "skyfield";

  // 💪 Handlers
  // One writer for the sheet's strips, each slice by its own.
  const handleChange = (next: QueryState): void => {
    onFollow(next);

    const { pagination = query.pagination, ...rest } = next;

    if (next.layout !== value.layout) {
      onLayoutChange(readLayoutOption(next.layout));
    } else if (
      JSON.stringify(rest) === JSON.stringify(query.value) &&
      JSON.stringify(pagination) !== JSON.stringify(query.pagination)
    ) {
      query.onPageChange(pagination);
    } else {
      query.onChange(next);
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="compact-bar"
    >
      <ArrangementSheet
        canCollapse={grouping.canCollapse}
        canExpand={grouping.canExpand}
        catalog={catalog}
        className="contents"
        closeLabel={showLabel}
        date={date}
        displayRows={{
          items: sky.items,
          onPick: sky.onPick,
          picked: sky.picked,
        }}
        entries={
          isSkyfield
            ? [
                {
                  label: "Skyfield",
                  render: () => (
                    <SkyfieldStrips className="flex flex-col items-start gap-2 [&_button]:min-h-11 [&_button]:min-w-11" />
                  ),
                  value: "View, focus and play",
                },
              ]
            : []
        }
        hidden={[
          ...(isSkyfield ? (["group", "sort"] as const) : []),
          ...(isPaged ? [] : (["page"] as const)),
        ]}
        hint={grouping.hint}
        locked={grouping.facets}
        menus={DISPLAY_MENUS}
        onChange={handleChange}
        onCollapseAll={grouping.onCollapseAll}
        onExpandAll={grouping.onExpandAll}
        renderValuePanel={(binding) => <ValuePanel {...binding} />}
        total={isPaged ? page?.total : undefined}
        value={value}
        variant={variant}
      />
    </div>
  );
}
