import { CUSTOM_VIEW } from "../../../../query-bar.constants";

import { SheetSetting } from "./components/sheet-setting/sheet-setting";
import { SheetStrips } from "./components/sheet-strips/sheet-strips";
import { useSheetEntries } from "./hooks/use-sheet-entries/use-sheet-entries";

import type { QueryMenuOptions } from "../../../../../query-strip/query-strip.types";
import type { AttributeCatalog } from "../../../../query-bar.types";
import type { AttributeQueryStripProperties } from "../attribute-query-strip/attribute-query-strip";
import type { ReactNode } from "react";
import { useQuerySlices } from "../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { useSelectMenu } from "../../../presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu";
import { useShownView } from "../../../presentation-strips/components/view-strip/hooks/use-shown-view/use-shown-view";

// 🔖 Type

/** What the strips take, and where their sheet sits. */
export interface ArrangementSheetProperties extends Pick<
  AttributeQueryStripProperties,
  | "failedAttributes"
  | "onChange"
  | "onCollapseAll"
  | "onExpandAll"
  | "onLoadOptions"
  | "renderValuePanel"
  | "value"
> {
  catalog: AttributeCatalog;
  className?: string | undefined;
  /** How the listed strips' menus search and open. */
  menus?: QueryMenuOptions | undefined;
  /** How many rows there are, which the closing button says. */
  total?: number | undefined;
  /** A phone's bar, or buttons beside a drawer. */
  variant: "bottom" | "side";
}

// 🧩 Component

/**
 * Renders the strips' compact form: a sheet of Group, Filter and Sort, the rest behind a fourth button.
 */
export function ArrangementSheet(
  properties: Readonly<ArrangementSheetProperties>,
): ReactNode {
  const { catalog, className, total, value, variant } = properties;

  // 🪝 Hooks
  const { findRequired } = useQuerySlices();
  const { toSharedChoices } = useSelectMenu();
  const { toShownView } = useShownView();
  const { toCloseLabel, toSheetEntries } = useSheetEntries();

  // 🏗 Setup
  const { required } = findRequired(value.filtering?.rules ?? [], catalog);
  const view = toShownView(catalog.views, value, required) ?? CUSTOM_VIEW.slug;
  const { menus, onChange } = properties;
  const bound = { catalog, menus, onChange, total, value };
  const choices = toSharedChoices(catalog);
  const entries = toSheetEntries(
    { catalog, choices, value, view },
    (setting) => (
      <SheetSetting
        {...bound}
        setting={setting}
      />
    ),
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <SheetStrips
      catalog={catalog}
      className={className}
      closeLabel={toCloseLabel(value, total)}
      entries={entries}
      failedAttributes={properties.failedAttributes}
      onChange={onChange}
      onCollapseAll={properties.onCollapseAll}
      onExpandAll={properties.onExpandAll}
      onLoadOptions={properties.onLoadOptions}
      renderValuePanel={properties.renderValuePanel}
      value={value}
      variant={variant}
    />
  );
}
