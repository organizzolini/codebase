import { useEffect } from "react";

import { useQueryCatalog } from "../query-link/hooks/use-query-catalog/use-query-catalog";

import { ArrangementSheet } from "./components/arrangement-sheet/arrangement-sheet";
import { useCompactFocus } from "./components/arrangement-sheet/hooks/use-compact-focus/use-compact-focus";
import { usePhoneLayout } from "./components/arrangement-sheet/hooks/use-phone-layout/use-phone-layout";
import { useSheetCatalog } from "./components/arrangement-sheet/hooks/use-sheet-catalog/use-sheet-catalog";
import { ValuePanel } from "./components/attribute-menu/components/value-panel/value-panel";
import { AttributeQueryStrip } from "./components/attribute-query-strip/attribute-query-strip";
import { useOptionRequests } from "./components/attribute-query-strip/hooks/use-option-requests/use-option-requests";
import { useDateFacet } from "./components/date-facet/hooks/use-date-facet/use-date-facet";
import { PageStrip } from "./components/presentation-strips/components/page-strip/page-strip";
import { PresentationStrips } from "./components/presentation-strips/presentation-strips";
import { SearchBox } from "./components/search-box/search-box";
import {
  ARRANGEMENT_STRIPS,
  NO_ICONS,
  STRIP_ICONS,
} from "./query-bar.constants";

import type { ArrangementSheetProperties } from "./components/arrangement-sheet/arrangement-sheet";
import type { RenderValuePanel } from "./components/attribute-menu/attribute-menu.types";
import type { PresentationStripsProperties } from "./components/presentation-strips/presentation-strips";
import type {
  QueryBarIcons,
  QueryBarStripProperties,
  QueryCatalog,
  QueryState,
} from "./query-bar.types";
import type { ReactNode } from "react";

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
      | "hidden"
      | "hint"
      | "locked"
    > {
  /** What the strips offer. */
  catalog: QueryCatalog;
  /** The results, drawn after the bar and before a phone's. */
  children?: ReactNode;
  /** Names the bar's element for tests, where a page's own is `query-bar`. */
  "data-testid"?: string;
  /**
   * Attributes whose options failed to load; drop one as it is asked for again.
   */
  failedAttributes?: readonly string[] | undefined;
  /**
   * Replaces the openers' icons, or draws none when false.
   */
  icons?: false | QueryBarIcons | undefined;
  /**
   * Closes every heading of a grouping facet, counted from 0.
   */
  onCollapseAll?: ((level: number) => void) | undefined;
  /**
   * Opens every drawn heading of a grouping facet, counted from 0.
   */
  onExpandAll?: ((level: number) => void) | undefined;
  /**
   * Called when an attribute's options are needed and absent;
   * the caller fetches them and redraws the catalog.
   */
  onLoadOptions?: ((attribute: string) => void) | undefined;
  /** A page's own strips, drawn last; a sheet draws `entries` instead. */
  ownStrips?: ReactNode;
  /** What days are picked in; the reader's own without it. */
  timeZone?: string | undefined;
  /** The link to the query a view sets, for its row. */
  toHref?: PresentationStripsProperties["toHref"];
  /** How many rows the page strip pages; without it the strip cannot tell the last page. */
  total?: number | undefined;
}

/** What the strips in a row take. */
type BarStripsProperties = Readonly<
  Omit<ArrangementSheetProperties, "className" | "entries" | "variant"> &
    Pick<QueryBarProperties, "ownStrips" | "toHref">
>;

// 🧩 Component

/**
 * Renders the query bar: a search box, then the strips over one query, or a sheet in their place.
 */
export function QueryBar(properties: Readonly<QueryBarProperties>): ReactNode {
  const {
    catalog,
    children,
    className = "flex flex-wrap items-center gap-2",
    "data-testid": testId,
    date,
    failedAttributes = [],
    hidden = [],
    icons,
    menus,
    onChange,
    onCollapseAll,
    onExpandAll,
    onLoadOptions,
    timeZone,
    total,
    value,
  } = properties;

  // 🪝 Hooks
  const { listNamedAttributes, listUnloaded, toRankedQuery } =
    useQueryCatalog();

  const { offered, sheet } = useSheetCatalog({ catalog, value });
  usePhoneLayout({ onChange, value });
  const { bar, follow } = useCompactFocus(value);
  const { drawStrips } = useBarStrips();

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
  const drawn = { ...STRIP_ICONS, ...(icons === false ? NO_ICONS : icons) };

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

  // What the select, group, sort, filter and sheet drawings all take.
  const arranging = {
    ...strip,
    canCollapse: properties.canCollapse,
    canExpand: properties.canExpand,
    failedAttributes,
    onCollapseAll,
    onExpandAll,
    onLoadOptions: load,
  };
  // What either drawing takes beside them.
  const extras = {
    date,
    displayRows: properties.displayRows,
    hidden,
    hint: properties.hint,
    icons: drawn,
    locked: properties.locked,
    renderValuePanel,
    total,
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
      {...extras}
      {...sheet}
      entries={properties.entries}
    />
  ) : (
    drawStrips({
      ...arranging,
      ...extras,
      ownStrips: properties.ownStrips,
      toHref: properties.toHref,
    })
  );

  return (
    <>
      <div
        ref={bar}
        className={className}
        data-testid="query-bar"
        {...(testId !== undefined && { "data-testid": testId })}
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

// 🔏 Private Functions

/** Draws the strips in a row, a page's own last; a component would pass a page's depth limit. */
function useBarStrips(): {
  drawStrips: (properties: BarStripsProperties) => ReactNode;
} {
  const { toDateFacet } = useDateFacet();

  const drawStrips = (properties: BarStripsProperties): ReactNode => {
    const {
      date,
      displayRows,
      hidden = [],
      hint,
      icons,
      locked,
      ownStrips,
      toHref,
      total,
      ...arranging
    } = properties;
    const { catalog, menus, onChange, value } = arranging;
    const strip = { catalog, menus, onChange, value };
    // What a page adds to a strip, by strip.
    const additions = {
      filter: date && { facets: { before: [toDateFacet(date)] } },
      group: { facets: locked, hint },
      select: undefined,
      sort: undefined,
    };

    return (
      <>
        <PresentationStrips
          {...strip}
          displayRows={displayRows}
          hidden={hidden}
          icons={icons}
          toHref={toHref}
        />
        {ARRANGEMENT_STRIPS.filter((name) => !hidden.includes(name)).map(
          (name) => (
            <AttributeQueryStrip
              key={name}
              {...arranging}
              {...additions[name]}
              icon={icons?.[name]}
              strip={name}
            />
          ),
        )}
        {hidden.includes("page") ? null : (
          <PageStrip
            {...strip}
            icon={icons?.page}
            total={total}
          />
        )}
        {ownStrips}
      </>
    );
  };

  return { drawStrips };
}
