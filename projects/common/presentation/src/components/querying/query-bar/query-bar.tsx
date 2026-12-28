import { useEffect } from "react";

import { useQueryCatalog } from "../query-link/hooks/use-query-catalog/use-query-catalog";

import { ArrangementSheet } from "./components/arrangement-sheet/arrangement-sheet";
import { useCompactFocus } from "./components/arrangement-sheet/hooks/use-compact-focus/use-compact-focus";
import { useSheetCatalog } from "./components/arrangement-sheet/hooks/use-sheet-catalog/use-sheet-catalog";
import { ValuePanel } from "./components/attribute-menu/components/value-panel/value-panel";
import { AttributeQueryStrip } from "./components/attribute-query-strip/attribute-query-strip";
import { useOptionRequests } from "./components/attribute-query-strip/hooks/use-option-requests/use-option-requests";
import { useDateFacet } from "./components/date-facet/hooks/use-date-facet/use-date-facet";
import { PageStrip } from "./components/presentation-strips/components/page-strip/page-strip";
import { PresentationStrips } from "./components/presentation-strips/presentation-strips";
import { SearchBox } from "./components/search-box/search-box";
import { BAR_STRIPS, NO_ICONS } from "./query-bar.constants";

import type {
  QueryMenuOptions,
  QueryStripAdditions,
} from "../query-strip/query-strip.types";
import type { ArrangementSheetProperties } from "./components/arrangement-sheet/arrangement-sheet";
import type { PresentationStripsProperties } from "./components/presentation-strips/presentation-strips";
import type { RenderValuePanel } from "./components/attribute-menu/attribute-menu.types";
import type {
  QueryBarIcons,
  QueryBarStripName,
  QueryBarStripProperties,
  QueryCatalog,
  QueryState,
} from "./query-bar.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The catalog, the query, its changes and filter loading. */
export interface QueryBarProperties
  extends
    Omit<
      QueryBarStripProperties,
      "catalog" | "facets" | "icon" | "renderInPlace"
    >,
    Pick<
      ArrangementSheetProperties,
      | "canCollapse"
      | "canExpand"
      | "date"
      | "displayRows"
      | "entries"
      | "hint"
      | "locked"
    > {
  /** What the strips offer. */
  catalog: QueryCatalog;
  /** The results, drawn after the bar and before a phone's. */
  children?: ReactNode;
  /**
   * Attributes whose options failed to load; drop one as it is asked for again.
   */
  failedAttributes?: readonly string[] | undefined;
  /** A page's own facets of each strip, drawn before and after its own. */
  facets?: Partial<Record<QueryBarStripName, QueryStripAdditions>> | undefined;
  /**
   * Replaces the openers' icons, or draws none when false.
   */
  icons?: false | QueryBarIcons | undefined;
  /**
   * Closes every heading of a grouping level, counted from 0.
   */
  onCollapseAll?: ((level: number) => void) | undefined;
  /**
   * Opens every drawn heading of a grouping level, counted from 0.
   */
  onExpandAll?: ((level: number) => void) | undefined;
  /**
   * Called when an attribute's options are needed and absent;
   * the caller fetches them and redraws the catalog.
   */
  onLoadOptions?: ((attribute: string) => void) | undefined;
  /** A page's own strips, drawn in the bar after the others. */
  ownStrips?: ReactNode;
  /** How one strip's menu searches and opens, in place of `menus`. */
  stripMenus?: Partial<Record<QueryBarStripName, QueryMenuOptions>> | undefined;
  /** The strips drawn, in order; every one without it. */
  strips?: readonly QueryBarStripName[] | undefined;
  /** What days are picked in; the reader's own without it. */
  timeZone?: string | undefined;
  /** Where picking a view links; none leaves its row plain. */
  toHref?: PresentationStripsProperties["toHref"];
  /** How many rows the page strip pages; without it the strip cannot tell the last page. */
  total?: number | undefined;
}

// 🧩 Component

/**
 * Renders the query bar: a search box, then the strips over one query, or a sheet in their place.
 */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const {
    catalog,
    children,
    className = "flex flex-wrap items-center gap-2",
    date,
    displayRows,
    facets,
    failedAttributes = [],
    hint,
    icons,
    locked,
    menus,
    onChange,
    onCollapseAll,
    onExpandAll,
    onLoadOptions,
    strips = BAR_STRIPS,
    timeZone,
    total,
    value,
  } = properties;

  // 🪝 Hooks
  const { listNamedAttributes, listUnloaded, toRankedQuery } =
    useQueryCatalog();

  const { toDateFacet } = useDateFacet();
  const { offered, sheet } = useSheetCatalog({ catalog, value });
  const { bar, follow } = useCompactFocus(value);

  // 🏗 Setup
  const strip = {
    catalog: offered,
    menus,
    onChange: (next: QueryState): void => {
      follow(next);
      onChange(toRankedQuery(next));
    },
    value,
  };
  const drawn = icons === false ? NO_ICONS : icons;

  const { load } = useOptionRequests({
    failedAttributes,
    onLoadOptions,
    unloaded: listUnloaded(catalog),
  });

  // 💪 Handlers
  // Drawn from here, so the menus stay shallow and never learn the time zone.
  const renderValuePanel: RenderValuePanel = (binding) => (
    <ValuePanel
      {...binding}
      timeZone={timeZone}
    />
  );

  // What the group, sort, filter and sheet drawings all take.
  const arranging = {
    ...strip,
    canCollapse: properties.canCollapse,
    canExpand: properties.canExpand,
    failedAttributes,
    onCollapseAll,
    onExpandAll,
    onLoadOptions: load,
    renderValuePanel,
  };
  const added: QueryBarProperties["facets"] = {
    ...(date && { filter: { before: [toDateFacet(date)] } }),
    ...(locked && { group: locked }),
    ...facets,
  };
  const renderStrip = (name: QueryBarStripName): ReactElement => {
    const own = {
      facets: added[name],
      menus: properties.stripMenus?.[name] ?? menus,
    };

    if (name === "group" || name === "sort" || name === "filter") {
      return (
        <AttributeQueryStrip
          key={name}
          {...arranging}
          facets={own.facets}
          hint={name === "group" ? hint : undefined}
          icon={drawn?.[name]}
          strip={name}
        />
      );
    }

    return name === "page" ? (
      <PageStrip
        key={name}
        {...strip}
        {...own}
        icon={drawn?.page}
        total={total}
      />
    ) : (
      <PresentationStrips
        key={name}
        {...strip}
        {...own}
        displayRows={displayRows}
        icons={drawn}
        only={name}
        toHref={properties.toHref}
      />
    );
  };

  // ♻️ Lifecycle
  // A shared link's filters need their options; a failed one waits for a press.
  useEffect(() => {
    for (const slug of listNamedAttributes(value, failedAttributes)) load(slug);
  });

  // 🏁 Early Returns

  // 🎨 Markup
  const isBottom = sheet?.variant === "bottom";
  // One place's two drawings, the sheet or the strips; a phone's ends the page.
  const controls = sheet ? (
    <ArrangementSheet
      {...arranging}
      {...sheet}
      date={date}
      displayRows={displayRows}
      entries={properties.entries}
      hidden={BAR_STRIPS.filter((name) => !strips.includes(name))}
      hint={hint}
      locked={locked}
      total={total}
    />
  ) : (
    <>
      {strips.map((name) => renderStrip(name))}
      {properties.ownStrips}
    </>
  );

  return (
    <>
      <div
        ref={bar}
        className={className}
        data-testid="query-bar"
      >
        {catalog.search === undefined ? null : (
          <SearchBox
            {...strip}
            ways={catalog.search}
          />
        )}
        {isBottom ? null : controls}
      </div>
      {children}
      {isBottom ? controls : null}
    </>
  );
}
