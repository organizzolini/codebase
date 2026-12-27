import { useEffect } from "react";

import { ArrangementStrips } from "./components/arrangement-strips/arrangement-strips";
import { ArrangementSheet } from "./components/arrangement-strips/components/arrangement-sheet/arrangement-sheet";
import { useSheetCatalog } from "./components/arrangement-strips/components/arrangement-sheet/hooks/use-sheet-catalog/use-sheet-catalog";
import { AttributeQueryStrip } from "./components/arrangement-strips/components/attribute-query-strip/attribute-query-strip";
import { useCompactFocus } from "./components/arrangement-strips/hooks/use-compact-focus/use-compact-focus";
import { useOptionRequests } from "./components/arrangement-strips/hooks/use-option-requests/use-option-requests";
import { ValuePanel } from "./components/attribute-menu/components/value-panel/value-panel";
import { PageStrip } from "./components/page-strip/page-strip";
import { PresentationStrips } from "./components/presentation-strips/presentation-strips";
import { SearchBox } from "./components/search-box/search-box";
import { ARRANGEMENT_STRIPS, NO_ICONS } from "./query-bar.constants";

import type { RenderValuePanel } from "./components/attribute-menu/attribute-menu.types";
import type {
  AnyQueryCatalog,
  QueryBarIcons,
  QueryBarStripProperties,
  QueryState,
} from "./query-bar.types";
import type { ReactNode } from "react";
import { useQueryCatalog } from "./hooks/use-query-catalog/use-query-catalog";

// 🔖 Type

/** The catalog, the query, its changes and filter loading. */
export interface QueryBarProperties extends Omit<
  QueryBarStripProperties,
  "catalog" | "facets" | "icon"
> {
  /** Of either shape; only the shared one folds into a sheet. */
  catalog: AnyQueryCatalog;
  /** The results, drawn after the bar and before a phone's. */
  children?: ReactNode;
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
  const {
    isAttributeCatalog,
    listNamedAttributes,
    listUnloaded,
    toRankedQuery,
  } = useQueryCatalog();

  const { offered, sheet } = useSheetCatalog({ catalog, value });
  const { bar, follow } = useCompactFocus(value);

  // 🏗 Setup
  const strip = {
    catalog: offered ?? catalog,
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
    failedAttributes,
    onCollapseAll,
    onExpandAll,
    onLoadOptions: load,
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
      renderValuePanel={renderValuePanel}
      total={total}
    />
  ) : (
    <>
      <PresentationStrips
        {...strip}
        icons={drawn}
      />
      {isAttributeCatalog(catalog) ? (
        ARRANGEMENT_STRIPS.map((name) => (
          <AttributeQueryStrip
            key={name}
            {...arranging}
            catalog={catalog}
            icon={drawn?.[name]}
            renderValuePanel={renderValuePanel}
            strip={name}
          />
        ))
      ) : (
        <ArrangementStrips
          {...arranging}
          catalog={catalog}
          icons={drawn}
        />
      )}
      <PageStrip
        {...strip}
        icon={drawn?.page}
        total={total}
      />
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
