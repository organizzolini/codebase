import { QuerySheet } from "../../../../../query-sheet/query-sheet";
import {
  toCollapseHandlers,
  toDrawing,
  toMenuAttributes,
  toWritten,
} from "../../../attribute-query-strip/attribute-query-strip.utilities";

import type { AttributeCatalog } from "../../../../../../query-bar.types";
import type { QuerySheetProperties } from "../../../../../query-sheet/query-sheet";
import type { AttributeQueryStripProperties } from "../../../attribute-query-strip/attribute-query-strip";
import type { ReactNode } from "react";

// 🔖 Type

/** What the strips take, and what their sheet draws around them. */
export interface SheetStripsProperties
  extends
    Pick<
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
    >,
    Pick<
      QuerySheetProperties,
      | "className"
      | "closeLabel"
      | "date"
      | "entries"
      | "locked"
      | "strips"
      | "variant"
    > {
  catalog: AttributeCatalog;
}

// 🧩 Component

/**
 * Renders the sheet of Group, Filter and Sort over the query as drawn, writing back what it changes.
 */
export function SheetStrips(
  properties: Readonly<SheetStripsProperties>,
): ReactNode {
  const { catalog, className, closeLabel, entries, value, variant } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup
  const drawing = toDrawing(catalog, value);
  const attributes = toMenuAttributes(catalog, drawing);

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
      closeLabel={closeLabel}
      date={properties.date}
      entries={entries}
      failedAttributes={properties.failedAttributes}
      hint={properties.hint}
      limits={catalog.limits}
      locked={properties.locked}
      onChange={(next) => {
        const written = toWritten(value, drawing, next);

        if (written !== value) properties.onChange(written);
      }}
      onOpen={properties.onLoadOptions}
      query={drawing.query}
      renderValuePanel={properties.renderValuePanel}
      strips={properties.strips}
      toIcon={catalog.toIcon}
      variant={variant}
    />
  );
}
