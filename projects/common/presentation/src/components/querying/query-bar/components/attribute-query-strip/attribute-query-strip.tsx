import { useQueryCatalog } from "../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { QueryStrip } from "../../../query-strip/query-strip";
import { AttributeMenu } from "../attribute-menu/attribute-menu";
import { RowActions } from "../facet-actions/components/row-actions/row-actions";
import { useFacetEdits } from "../facet-actions/hooks/use-facet-edits/use-facet-edits";

import { ATTRIBUTE_STRIPS } from "./attribute-query-strip.constants";
import { toOrFacet } from "./or-facet.prototype";
import { useAttributeStrip } from "./hooks/use-attribute-strip/use-attribute-strip";
import { useEditedFilter } from "./hooks/use-edited-filter/use-edited-filter";
import { useStripDrawing } from "./hooks/use-strip-drawing/use-strip-drawing";

import type {
  QueryBarStripProperties,
  QueryCatalog,
  QueryState,
} from "../../query-bar.types";
import type {
  AttributeStrip,
  RenderValuePanel,
} from "../attribute-menu/attribute-menu.types";
import type {
  EditedFilter,
  FacetsContext,
} from "./attribute-query-strip.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The strip drawn, its catalog and query, and what loads and collapses. */
export interface AttributeQueryStripProperties extends Omit<
  QueryBarStripProperties,
  "menus"
> {
  /** Whether a level has headings to close; offered without it. */
  canCollapse?: ((level: number) => boolean) | undefined;
  canExpand?: ((level: number) => boolean) | undefined;
  catalog: QueryCatalog;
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
 * Renders a group, sort or filter strip over the attributes: the opener opens their menu, each facet its actions, operator or values.
 */
export function AttributeQueryStrip(
  properties: Readonly<AttributeQueryStripProperties>,
): ReactNode {
  const { catalog, onChange, strip, value } = properties;
  const { className = "contents" } = properties;
  const { tidyFilters } = useFacetEdits();
  const { setSlice } = useQueryCatalog();
  const { toCollapseHandlers, toFacets, toWritten } = useAttributeStrip();
  const { drawStrip } = useStripDrawing();

  // 🏗 Setup
  const { attributes, drawing, index, names, query } = drawStrip(
    catalog,
    value,
    strip,
  );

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
  const context: FacetsContext = {
    catalog,
    editedAt: filter.editedAt,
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
  };
  // PROTOTYPE: each "or" is one facet, where its first part is.
  const joined = new Set<string>();
  const facets = toFacets(context).flatMap((facet) => {
    const at = facet.actions && "at" in facet.actions ? facet.actions.at : -1;
    const either =
      strip === "filter" ? query.filtering?.rules[at]?.either : undefined;

    if (either === undefined) return [facet];
    if (joined.has(either)) return [];

    joined.add(either);

    return [
      toOrFacet(either, {
        attributes,
        context,
        onTidy: () => {
          const written = toWritten(
            value,
            { ...drawing, setSlice },
            tidyFilters(query),
          );

          if (written !== value) onChange(written);
        },
      }),
    ];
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
