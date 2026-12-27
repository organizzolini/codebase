import { QuerySheet } from "../../../../../query-sheet/query-sheet";

import type { AttributeCatalog } from "../../../../../../query-bar.types";
import type { QuerySheetProperties } from "../../../../../query-sheet/query-sheet";
import type { AttributeQueryStripProperties } from "../../../attribute-query-strip/attribute-query-strip";
import type { ReactNode } from "react";
import { useAttributeStrip } from "../../../attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip";

// 🔖 Type

/** What the strips take, and what their sheet draws around them. */
export interface SheetStripsProperties
  extends
    Pick<
      AttributeQueryStripProperties,
      | "failedAttributes"
      | "onChange"
      | "onCollapseAll"
      | "onExpandAll"
      | "onLoadOptions"
      | "renderValuePanel"
      | "value"
    >,
    Pick<
      QuerySheetProperties,
      "className" | "closeLabel" | "entries" | "variant"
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
  const { toCollapseHandlers, toDrawing, toMenuAttributes, toWritten } =
    useAttributeStrip();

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
      entries={entries}
      failedAttributes={properties.failedAttributes}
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
