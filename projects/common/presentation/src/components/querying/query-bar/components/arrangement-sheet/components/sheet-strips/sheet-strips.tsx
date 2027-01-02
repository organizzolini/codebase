import { useQueryCatalog } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useQuerySlices } from "../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { ARRANGEMENT_STRIPS } from "../../../../query-bar.constants";
import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useAttributeStrip } from "../../../attribute-query-strip/hooks/use-attribute-strip/use-attribute-strip";
import { useMenuAttributes } from "../../../attribute-query-strip/hooks/use-menu-attributes/use-menu-attributes";
import { QuerySheet } from "../../../query-sheet/query-sheet";

import type { QueryCatalog } from "../../../../query-bar.types";
import type { AttributeQueryStripProperties } from "../../../attribute-query-strip/attribute-query-strip";
import type { QuerySheetProperties } from "../../../query-sheet/query-sheet";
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
      | "icons"
      | "isPhone"
      | "locked"
      | "opened"
      | "strips"
    > {
  catalog: QueryCatalog;
}

// 🧩 Component

/**
 * Renders the sheet of Select, Group, Sort and Filter over the query as drawn, writing back what it changes.
 */
export function SheetStrips(
  properties: Readonly<SheetStripsProperties>,
): ReactNode {
  const { catalog, className, closeLabel, entries, value } = properties;

  // 🪝 Hooks
  const { canScore } = useQuerySlices();
  const { setSlice } = useQueryCatalog();
  const { toCollapseHandlers, toDrawing, toWritten } = useAttributeStrip();
  const { indexAttributes } = useAttributeIndex();
  const { isStripOffered, toMenuAttributes, toMenuIcon } = useMenuAttributes();

  // 🏗 Setup
  const drawing = toDrawing(catalog, value, canScore);
  const attributes = toMenuAttributes(catalog, drawing);
  const index = indexAttributes(attributes);
  const strips = (properties.strips ?? ARRANGEMENT_STRIPS).filter((strip) =>
    isStripOffered(catalog, index, strip),
  );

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
      icons={properties.icons}
      isLoading={catalog.isLoading}
      isPhone={properties.isPhone}
      limits={catalog.limits}
      locked={properties.locked}
      onChange={(next) => {
        const written = toWritten(value, { ...drawing, setSlice }, next);

        if (written !== value) properties.onChange(written);
      }}
      onOpen={properties.onLoadOptions}
      opened={properties.opened}
      query={drawing.query}
      renderValuePanel={properties.renderValuePanel}
      strips={strips}
      toIcon={toMenuIcon(catalog)}
    />
  );
}
