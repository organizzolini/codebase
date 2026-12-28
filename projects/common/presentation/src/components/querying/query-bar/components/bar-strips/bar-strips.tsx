import { useDateFacet } from "../date-facet/hooks/use-date-facet/use-date-facet";

import { AttributeQueryStrip } from "./components/attribute-query-strip/attribute-query-strip";
import { PageStrip } from "./components/presentation-strips/components/page-strip/page-strip";
import { PresentationStrips } from "./components/presentation-strips/presentation-strips";

import type {
  QueryMenuOptions,
  QueryStripAdditions,
} from "../../../query-strip/query-strip.types";
import type { QueryBarStripName } from "../../query-bar.types";
import type { FilterDateRange } from "../date-facet/date-facet.types";
import type { AttributeQueryStripProperties } from "./components/attribute-query-strip/attribute-query-strip";
import type { PresentationStripsProperties } from "./components/presentation-strips/presentation-strips";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** One query, how each strip is drawn over it, and which are. */
export interface BarStripsProperties
  extends
    Omit<
      AttributeQueryStripProperties,
      "className" | "facets" | "icon" | "strip"
    >,
    Pick<PresentationStripsProperties, "displayRows" | "icons" | "toHref"> {
  /** A page's own strips, after the others. */
  children?: ReactNode;
  /** The days, first in Filter. */
  date?: FilterDateRange | undefined;
  /** A page's own facets of each strip, before and after its own. */
  facets?: Partial<Record<QueryBarStripName, QueryStripAdditions>> | undefined;
  /** The levels the layout holds, in Group. */
  locked?: QueryStripAdditions | undefined;
  /** How every strip's menu searches and opens. */
  menus?: QueryMenuOptions | undefined;
  /** How one strip's menu searches and opens, in place of `menus`. */
  stripMenus?: Partial<Record<QueryBarStripName, QueryMenuOptions>> | undefined;
  /** The strips drawn, in order. */
  strips: readonly QueryBarStripName[];
  /** How many rows the page strip pages. */
  total?: number | undefined;
}

// 🧩 Component

/**
 * Renders the bar's strips over one query, in the order asked for.
 */
export function BarStrips(
  properties: Readonly<BarStripsProperties>,
): ReactNode {
  const {
    children,
    date,
    displayRows,
    facets,
    hint,
    icons,
    locked,
    menus,
    stripMenus,
    strips,
    toHref,
    total,
    ...strip
  } = properties;

  // 🪝 Hooks
  const { toDateFacet } = useDateFacet();

  // 🏗 Setup
  const added: BarStripsProperties["facets"] = {
    ...(date && { filter: { before: [toDateFacet(date)] } }),
    ...(locked && { group: locked }),
    ...facets,
  };

  // 💪 Handlers
  const renderStrip = (name: QueryBarStripName): ReactElement => {
    const own = { facets: added[name], menus: stripMenus?.[name] ?? menus };
    const { catalog, onChange, value } = strip;
    const shared = { ...own, catalog, onChange, value };

    if (name === "group" || name === "sort" || name === "filter") {
      return (
        <AttributeQueryStrip
          key={name}
          {...strip}
          {...own}
          hint={name === "group" ? hint : undefined}
          icon={icons?.[name]}
          strip={name}
        />
      );
    }

    return name === "page" ? (
      <PageStrip
        key={name}
        {...shared}
        icon={icons?.page}
        total={total}
      />
    ) : (
      <PresentationStrips
        key={name}
        {...shared}
        displayRows={displayRows}
        icons={icons}
        only={name}
        toHref={toHref}
      />
    );
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      {strips.map((name) => renderStrip(name))}
      {children}
    </>
  );
}
