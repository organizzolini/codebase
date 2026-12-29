import { useEffect } from "react";

import { useQueryCatalog } from "../query-link/hooks/use-query-catalog/use-query-catalog";

import { ArrangementSheet } from "./components/arrangement-sheet/arrangement-sheet";
import { useCompactFocus } from "./components/arrangement-sheet/hooks/use-compact-focus/use-compact-focus";
import { useSheetCatalog } from "./components/arrangement-sheet/hooks/use-sheet-catalog/use-sheet-catalog";
import { ValuePanel } from "./components/attribute-menu/components/value-panel/value-panel";
import { AttributeQueryStrip } from "./components/bar-strips/components/attribute-query-strip/attribute-query-strip";
import { useOptionRequests } from "./components/bar-strips/components/attribute-query-strip/hooks/use-option-requests/use-option-requests";
import { PageStrip } from "./components/bar-strips/components/presentation-strips/components/page-strip/page-strip";
import { PresentationStrips } from "./components/bar-strips/components/presentation-strips/presentation-strips";
import { useBarStrips } from "./components/bar-strips/hooks/use-bar-strips/use-bar-strips";
import { SearchBox } from "./components/search-box/search-box";
import { BAR_STRIPS } from "./query-bar.constants";

import type { ArrangementSheetProperties } from "./components/arrangement-sheet/arrangement-sheet";
import type { RenderValuePanel } from "./components/attribute-menu/attribute-menu.types";
import type { PresentationStripsProperties } from "./components/bar-strips/components/presentation-strips/presentation-strips";
import type { BarStripsOptions } from "./components/bar-strips/hooks/use-bar-strips/use-bar-strips.types";
import type {
  QueryBarIcons,
  QueryBarStripName,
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
      | "hint"
      | "locked"
    >,
    Pick<BarStripsOptions, "facets" | "stripMenus">,
    Pick<PresentationStripsProperties, "toHref"> {
  /** What the strips offer. */
  catalog: QueryCatalog;
  /** The results, drawn after the bar and before a phone's. */
  children?: ReactNode;
  /** Names the bar to tests, where a page's own takes the name. */
  "data-testid"?: string | undefined;
  /**
   * Attributes whose options failed to load; drop one as it is asked for again.
   */
  failedAttributes?: readonly string[] | undefined;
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
  /** The strips drawn, in order; every one without it. */
  strips?: readonly QueryBarStripName[] | undefined;
  /** What days are picked in; the reader's own without it. */
  timeZone?: string | undefined;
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
    failedAttributes = [],
    onChange,
    strips = BAR_STRIPS,
    value,
    ...page
  } = properties;

  // 🪝 Hooks
  const { listNamedAttributes, listUnloaded, toRankedQuery } =
    useQueryCatalog();

  const { offered, sheet } = useSheetCatalog({ catalog, value });
  const { bar, follow } = useCompactFocus(value);
  const { hidden, presentation, toStripParts } = useBarStrips(properties);

  // 🏗 Setup
  const strip = {
    catalog: offered,
    menus: properties.menus,
    onChange: (next: QueryState): void => {
      follow(next);
      onChange(toRankedQuery(next));
    },
    value,
  };

  const { load } = useOptionRequests({
    failedAttributes,
    onLoadOptions: properties.onLoadOptions,
    unloaded: listUnloaded(catalog),
  });

  // 💪 Handlers
  // Drawn from here, so the menus stay shallow and never learn the time zone.
  const renderValuePanel: RenderValuePanel = (binding) => (
    <ValuePanel
      {...binding}
      timeZone={properties.timeZone}
    />
  );

  // What the sheet and the strips both take.
  const arranging = {
    ...page,
    ...strip,
    failedAttributes,
    onLoadOptions: load,
    renderValuePanel,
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
      hidden={hidden}
    />
  ) : (
    <>
      {strips.map((name) => {
        const parts = { ...arranging, ...toStripParts(name) };

        if (name === "page")
          return (
            <PageStrip
              key={name}
              {...parts}
            />
          );

        return name === "group" || name === "sort" || name === "filter" ? (
          <AttributeQueryStrip
            key={name}
            {...parts}
            strip={name}
          />
        ) : (
          <PresentationStrips
            key={name}
            {...strip}
            {...toStripParts(name)}
            {...presentation}
            only={name}
          />
        );
      })}
      {properties.ownStrips}
    </>
  );

  return (
    <>
      <div
        ref={bar}
        className={className}
        data-testid={properties["data-testid"] ?? "query-bar"}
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
