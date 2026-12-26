import { findRequired } from "../../../../../query-link/query-link.utilities";
import {
  ARRANGEMENT_STRIPS,
  CUSTOM_VIEW,
} from "../../../../query-bar.constants";
import { toSharedChoices } from "../../../presentation-strips/components/select-strip/select-strip.utilities";
import { toShownView } from "../../../presentation-strips/components/view-strip/view-strip.utilities";

import { toCloseLabel, toSheetEntries } from "./arrangement-sheet.utilities";
import { SheetSetting } from "./components/sheet-setting/sheet-setting";
import { SheetStrips } from "./components/sheet-strips/sheet-strips";

import type { QueryMenuOptions } from "../../../../../query-strip/query-strip.types";
import type { AttributeCatalog } from "../../../../query-bar.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";
import type { PresentationStripsProperties } from "../../../presentation-strips/presentation-strips";
import type { QuerySheetProperties } from "../../../query-sheet/query-sheet";
import type { QuerySheetEntry } from "../../../query-sheet/query-sheet.types";
import type { AttributeQueryStripProperties } from "../attribute-query-strip/attribute-query-strip";
import type { SheetSettingName } from "./arrangement-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** What the strips take, and where their sheet sits. */
export interface ArrangementSheetProperties extends Pick<
  AttributeQueryStripProperties,
  | "canCollapse"
  | "canExpand"
  | "failedAttributes"
  | "hint"
  | "onChange"
  | "onCollapseAll"
  | "onExpandAll"
  | "onLoadOptions"
  | "renderValuePanel"
  | "value"
> {
  catalog: AttributeCatalog;
  className?: string | undefined;
  /** The date range, drawn first in Filter. */
  date?: QuerySheetProperties["date"];
  /** A page's own rows of Display. */
  displayRows?: PresentationStripsProperties["displayRows"];
  /** A page's own entries, listed after the strips'. */
  entries?: readonly QuerySheetEntry[] | undefined;
  /** The strips a page does not draw now. */
  hidden?: readonly (AttributeStrip | SheetSettingName)[] | undefined;
  /** The levels a page sets itself, drawn locked in Group. */
  locked?: QuerySheetProperties["locked"];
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
  const { displayRows, hidden = [] } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { required } = findRequired(value.filtering?.rules ?? [], catalog);
  const view = toShownView(catalog.views, value, required) ?? CUSTOM_VIEW.slug;
  const { menus, onChange } = properties;
  const bound = { catalog, menus, onChange, total, value };
  const choices = toSharedChoices(catalog);
  const listed = toSheetEntries(
    { catalog, choices, hidden, value, view },
    (setting) => (
      <SheetSetting
        {...bound}
        displayRows={displayRows}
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
      canCollapse={properties.canCollapse}
      canExpand={properties.canExpand}
      catalog={catalog}
      className={className}
      closeLabel={toCloseLabel(value, total)}
      date={properties.date}
      entries={[...listed, ...(properties.entries ?? [])]}
      failedAttributes={properties.failedAttributes}
      hint={properties.hint}
      locked={properties.locked}
      onChange={onChange}
      onCollapseAll={properties.onCollapseAll}
      onExpandAll={properties.onExpandAll}
      onLoadOptions={properties.onLoadOptions}
      renderValuePanel={properties.renderValuePanel}
      strips={ARRANGEMENT_STRIPS.filter((strip) => !hidden.includes(strip))}
      value={value}
      variant={variant}
    />
  );
}
