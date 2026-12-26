import { findRequired } from "../../../../../query-link/query-link.utilities";
import { COUNT_FORMAT } from "../../../../../query-pager/query-pager.constants";
import { CUSTOM_VIEW } from "../../../../query-bar.constants";
import { toShownView } from "../../../presentation-strips/components/view-strip/view-strip.utilities";
import { QuerySheet } from "../../../query-sheet/query-sheet";
import {
  toCollapseHandlers,
  toDrawing,
  toSortAttributes,
  toWritten,
} from "../attribute-query-strip/attribute-query-strip.utilities";

import { toSheetEntries } from "./arrangement-sheet.utilities";
import { SheetSetting } from "./components/sheet-setting/sheet-setting";

import type { QueryMenuOptions } from "../../../../../query-strip/query-strip.types";
import type { AttributeCatalog } from "../../../../query-bar.types";
import type { AttributeQueryStripProperties } from "../attribute-query-strip/attribute-query-strip";
import type { ReactNode } from "react";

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
  const { catalog, className, failedAttributes, total, value, variant } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup
  const drawing = toDrawing(catalog, value);
  const attributes = toSortAttributes(catalog, drawing);
  const { required } = findRequired(value.filtering?.rules ?? [], catalog);
  const view = toShownView(catalog.views, value, required) ?? CUSTOM_VIEW.slug;
  const { menus, onChange } = properties;
  const bound = { catalog, menus, onChange, total, value };
  const entries = toSheetEntries({ catalog, value, view }, (setting) => (
    <SheetSetting
      {...bound}
      setting={setting}
    />
  ));

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QuerySheet
      {...toCollapseHandlers(
        { attributes, query: drawing.query, strip: "group" },
        properties,
      )}
      attributes={attributes}
      className={className}
      closeLabel={
        total === undefined
          ? undefined
          : `Show ${COUNT_FORMAT.format(total)} results`
      }
      entries={entries}
      failedAttributes={failedAttributes}
      limits={catalog.limits}
      onChange={(next) => {
        const written = toWritten(value, drawing, next);

        if (written !== value) properties.onChange(written);
      }}
      onOpen={properties.onLoadOptions}
      query={drawing.query}
      renderValuePanel={properties.renderValuePanel}
      variant={variant}
    />
  );
}
