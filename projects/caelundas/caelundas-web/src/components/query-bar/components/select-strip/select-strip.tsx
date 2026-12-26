import { MousePointer2 } from "lucide-react";

import { SelectStrip as SharedSelectStrip } from "@codebase/presentation";

import { isMetricLayout } from "../../hooks/use-layout-parameters/layout-names.utilities";
import { PICKER_MENUS } from "../../query-string.constants";

import type { LayoutName } from "../../hooks/use-layout-parameters/layout-names.types";
import type { AnyQueryCatalog, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** What can be selected, what is, and the layout that shows it. */
export interface SelectStripProperties {
  catalog: AnyQueryCatalog;
  className?: string;
  layout: LayoutName;
  onChange: (next: QueryState) => void;
  value: QueryState;
}

// 🧩 Component

/** Renders the shared Select strip: the table's columns, or a metric layout's metrics. */
export function SelectStrip(
  properties: Readonly<SelectStripProperties>,
): ReactNode {
  const {
    catalog,
    className = "contents",
    layout,
    onChange,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const placeholder = layout === "table" ? "Select..." : "Select metrics";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // Only the table's columns and a metric layout's metrics are selected.
  if (layout !== "table" && !isMetricLayout(layout)) return null;

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="select-strip"
    >
      <SharedSelectStrip
        catalog={catalog}
        className="contents"
        icon={MousePointer2}
        menus={{ ...PICKER_MENUS, placeholder }}
        onChange={onChange}
        value={value}
      />
    </div>
  );
}
