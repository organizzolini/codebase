import { QueryStrip } from "../../../../../query-strip/query-strip";
import { AttributeMenu } from "../../../attribute-menu/attribute-menu";
import { indexAttributes } from "../../../attribute-menu/components/attribute-index/attribute-index.utilities";
import { toFacetName } from "../../../facet-actions/components/facet-name/facet-name.utilities";
import { RowActions } from "../../../facet-actions/components/row-actions/row-actions";
import { tidyFilters } from "../../../facet-actions/facet-actions.utilities";

import { ATTRIBUTE_STRIPS } from "./attribute-query-strip.constants";
import {
  toCollapseHandlers,
  toDrawing,
  toFacets,
  toMenuAttributes,
  toWritten,
} from "./attribute-query-strip.utilities";
import { useEditedFilter } from "./hooks/use-edited-filter/use-edited-filter";

import type {
  AnyCatalogStripProperties,
  AttributeCatalog,
  QueryState,
} from "../../../../query-bar.types";
import type {
  AttributeStrip,
  RenderValuePanel,
} from "../../../attribute-menu/attribute-menu.types";
import type { EditedFilter } from "./attribute-query-strip.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The strip drawn, its catalog and query, and what loads and collapses. */
export interface AttributeQueryStripProperties extends Omit<
  AnyCatalogStripProperties,
  "catalog" | "menus"
> {
  /** Whether a level has headings to close; offered without it. */
  canCollapse?: ((level: number) => boolean) | undefined;
  canExpand?: ((level: number) => boolean) | undefined;
  catalog: AttributeCatalog;
  /** The attributes whose values could not be read. */
  failedAttributes?: readonly string[] | undefined;
  /** The opener's tooltip. */
  hint?: string | undefined;
  /** Told the place of a level's first expanded one. */
  onCollapseAll?: ((level: number) => void) | undefined;
  onExpandAll?: ((level: number) => void) | undefined;
  /** Told of an attribute opened in Filter, to read its values. */
  onLoadOptions?: ((attribute: string) => void) | undefined;
  /** Draws a typed attribute's inputs in Filter. */
  renderValuePanel: RenderValuePanel;
  strip: AttributeStrip;
}

// 🧩 Component

/**
 * Renders a group, sort or filter strip over the shared attributes: the opener opens their menu, each facet its actions, operator or values.
 */
export function AttributeQueryStrip(
  properties: Readonly<AttributeQueryStripProperties>,
): ReactNode {
  const { catalog, onChange, strip, value } = properties;
  const { className = "contents" } = properties;

  // 🏗 Setup
  const drawing = toDrawing(catalog, value);
  const { query } = drawing;
  const attributes = toMenuAttributes(catalog, drawing);
  // Indexed on each drawing: a memo's callback would pass the depth limit.
  const index = indexAttributes(attributes);

  // 🪝 Hooks
  const filter = useEditedFilter({ rules: query.filtering?.rules ?? [] });

  // 💪 Handlers
  const handleChange = (next: QueryState): void => {
    const written = toWritten(value, drawing, next);

    if (written !== value) onChange(written);
  };
  const source = {
    index,
    onChange: handleChange,
    ...toCollapseHandlers({ attributes, query, strip }, properties),
    onOr: (either: string, field: string): void => {
      filter.setEdited({ either, field });
    },
    query,
    strip,
  };
  const renderMenu = (
    close: () => void,
    edited?: Readonly<EditedFilter>,
  ): ReactElement => (
    <AttributeMenu
      attributes={attributes}
      either={edited?.either}
      failedAttributes={properties.failedAttributes}
      limits={catalog.limits}
      onChange={handleChange}
      onClose={close}
      onOpen={properties.onLoadOptions}
      opensOn={edited?.field}
      query={query}
      renderRowEnd={(attribute, tabIndex) => (
        <RowActions
          {...source}
          attribute={attribute}
          either={edited?.either}
          onOr={(joined, field) => {
            // The opener's menu gives way to the "or"'s own. A filter's turns
            // to it: closing one would tidy the "or" just joined away.
            if (edited === undefined) close();
            source.onOr(joined, field);
          }}
          tabIndex={tabIndex}
        />
      )}
      renderValuePanel={properties.renderValuePanel}
      strip={strip}
      toIcon={catalog.toIcon}
    />
  );
  const names: ReturnType<typeof toFacetName>[] = [];
  const items = {
    filter: query.filtering?.rules,
    group: query.grouping?.levels,
    sort: query.sorting?.levels,
  };

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const at of (items[strip] ?? []).keys()) {
    names.push(toFacetName(index, query, { at, strip }));
  }

  const facets = toFacets({
    catalog,
    editedAt: filter.editedAt,
    names,
    onValues: (edited, isOpen) => {
      filter.setEdited(isOpen ? edited : undefined);

      // Leaving an "or" makes plain whatever it left alone.
      const written = isOpen
        ? value
        : toWritten(value, drawing, tidyFilters(query));

      if (written !== value) onChange(written);
    },
    query,
    renderValues: renderMenu,
    source,
    strip,
  });

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={filter.strip}
      className={className}
      data-testid="attribute-query-strip"
    >
      <QueryStrip
        added={properties.facets}
        model={{
          facets,
          hint: properties.hint,
          icon:
            properties.icon === undefined
              ? ATTRIBUTE_STRIPS[strip].icon
              : properties.icon,
          panel: renderMenu,
          title: ATTRIBUTE_STRIPS[strip].title,
        }}
      />
    </div>
  );
}
