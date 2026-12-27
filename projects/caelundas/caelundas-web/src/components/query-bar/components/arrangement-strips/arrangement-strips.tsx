import { ListTree } from "lucide-react";

import {
  AttributeQueryStrip,
  useDateFacet,
  ValuePanel,
} from "@codebase/presentation";

import type { UseGroupCapabilitiesResult } from "../../hooks/use-group-capabilities/use-group-capabilities.types";
import type { LayoutName } from "../../hooks/use-layout-parameters/layout-names.types";
import type {
  FilterDateRange,
  QueryCatalog,
  QueryState,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** What Group, Sort and Filter draw, and the layout's say. */
export interface ArrangementStripsProperties {
  catalog: QueryCatalog;
  className?: string;
  /** The days the layout shows, drawn first in Filter. */
  date?: FilterDateRange | undefined;
  grouping: UseGroupCapabilitiesResult;
  layout: LayoutName;
  onChange: (next: QueryState) => void;
  value: QueryState;
}

// 🧩 Component

/** Renders the shared Group, Sort and Filter strips; the skyfield has the last alone. */
export function ArrangementStrips(
  properties: Readonly<ArrangementStripsProperties>,
): ReactNode {
  const { catalog, className = "contents", date, grouping } = properties;
  const { layout, onChange, value } = properties;

  // 🪝 Hooks
  const { toDateFacet } = useDateFacet();

  // 🏗 Setup
  const dates = date === undefined ? [] : [toDateFacet(date)];
  const strip = { catalog, onChange, value };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="arrangement-strips"
    >
      {layout === "skyfield" ? null : (
        <>
          <div
            className="contents"
            data-testid="group-strip"
          >
            <AttributeQueryStrip
              {...strip}
              canCollapse={grouping.canCollapse}
              canExpand={grouping.canExpand}
              facets={grouping.facets}
              hint={grouping.hint}
              icon={ListTree}
              onCollapseAll={grouping.onCollapseAll}
              onExpandAll={grouping.onExpandAll}
              renderValuePanel={(binding) => <ValuePanel {...binding} />}
              strip="group"
            />
          </div>
          <div
            className="contents"
            data-testid="sort-strip"
          >
            <AttributeQueryStrip
              {...strip}
              renderValuePanel={(binding) => <ValuePanel {...binding} />}
              strip="sort"
            />
          </div>
        </>
      )}
      <div
        className="contents"
        data-testid="filter-strip"
      >
        <AttributeQueryStrip
          {...strip}
          facets={{ after: [], before: dates }}
          renderValuePanel={(binding) => <ValuePanel {...binding} />}
          strip="filter"
        />
      </div>
    </div>
  );
}
