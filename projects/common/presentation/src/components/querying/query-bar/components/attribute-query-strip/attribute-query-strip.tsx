import { useQueryCatalog } from "../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { QueryStrip } from "../../../query-strip/query-strip";
import { STRIP_ICONS } from "../../query-bar.constants";
import { AttributeMenu } from "../attribute-menu/attribute-menu";
import { RowActions } from "../facet-actions/components/row-actions/row-actions";
import { useFacetEdits } from "../facet-actions/hooks/use-facet-edits/use-facet-edits";

import { ATTRIBUTE_STRIP_TITLES } from "./attribute-query-strip.constants";
import { useAttributeStrip } from "./hooks/use-attribute-strip/use-attribute-strip";
import { useEditedFilter } from "./hooks/use-edited-filter/use-edited-filter";
import { useMenuAttributes } from "./hooks/use-menu-attributes/use-menu-attributes";
import { useStripDrawing } from "./hooks/use-strip-drawing/use-strip-drawing";

import type { QueryState } from "../../../query-link/components/query-language/query-language.types";
import type {
  QueryBarStripProperties,
  QueryCatalog,
} from "../../query-bar.types";
import type {
  AttributeStrip,
  RenderValuePanel,
} from "../attribute-menu/attribute-menu.types";
import type { EditedFilter } from "./attribute-query-strip.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The strip drawn, its catalog and query, and what loads and collapses. */
export interface AttributeQueryStripProperties extends Omit<
  QueryBarStripProperties,
  "menus"
> {
  /** Whether a facet has headings to close; offered without it. */
  canCollapse?: ((level: number) => boolean) | undefined;
  canExpand?: ((level: number) => boolean) | undefined;
  catalog: QueryCatalog;
  /** The attributes whose values could not be read. */
  failedAttributes?: readonly string[] | undefined;
  /** The opener's tooltip. */
  hint?: string | undefined;
  /** Told the place of a facet's first expanded one. */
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
 * Renders a group, select, sort or filter strip over the attributes: the opener opens their menu, each facet its actions, operator or values.
 */
export function AttributeQueryStrip(
  properties: Readonly<AttributeQueryStripProperties>,
): ReactNode {
  const { catalog, onChange, strip, value } = properties;
  const { className = "contents" } = properties;
  const { tidyFilters } = useFacetEdits();
  const { setSlice } = useQueryCatalog();
  const { toCollapseHandlers, toFacets, toWritten } = useAttributeStrip();
  const { isStripOffered, toMenuIcon } = useMenuAttributes();
  const { drawStrip } = useStripDrawing();

  // 🏗 Setup
  const { attributes, drawing, index, names, query } = drawStrip(
    catalog,
    value,
    strip,
  );
  const toIcon = toMenuIcon(catalog);

  // 🪝 Hooks
  const filter = useEditedFilter({ rules: query.filtering?.rules ?? [] });

  // 💪 Handlers
  const handleChange = (next: QueryState): void => {
    const written = toWritten(value, { ...drawing, setSlice }, next);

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
      isLoading={catalog.isLoading}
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
      toIcon={toIcon}
    />
  );
  const facets = toFacets({
    catalog: { limits: catalog.limits, toIcon },
    editedAt: filter.editedAt,
    isFollowing: (properties.facets?.before ?? []).length > 0,
    names,
    onValues: (edited, isOpen) => {
      filter.setEdited(isOpen ? edited : undefined);

      // Leaving an "or" makes plain whatever it left alone.
      const written = isOpen
        ? value
        : toWritten(value, { ...drawing, setSlice }, tidyFilters(query));

      if (written !== value) onChange(written);
    },
    query,
    renderValues: renderMenu,
    source,
    strip,
  });

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (!isStripOffered(catalog, index, strip)) return null;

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
              ? STRIP_ICONS[strip]
              : properties.icon,
          panel: renderMenu,
          title: ATTRIBUTE_STRIP_TITLES[strip],
        }}
      />
    </div>
  );
}
