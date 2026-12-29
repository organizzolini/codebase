import type {
  QueryMenuOptions,
  QueryStripAdditions,
} from "../../../../../query-strip/query-strip.types";
import type {
  QueryBarIcons,
  QueryBarStripName,
  QueryBarStripProperties,
} from "../../../../query-bar.types";
import type { FilterDateRange } from "../../../date-facet/date-facet.types";
import type { PresentationStripsProperties } from "../../components/presentation-strips/presentation-strips";

// 🏷️ Types

/** What a page asks of the bar's strips. */
export interface BarStripsOptions extends Omit<PresentationParts, "icons"> {
  /** The days, first in Filter. */
  date?: FilterDateRange | undefined;
  /** A page's own facets of each strip, before and after its own. */
  facets?: Partial<Record<QueryBarStripName, QueryStripAdditions>> | undefined;
  /** Group's tooltip. */
  hint?: string | undefined;
  /** The openers' icons, or none drawn when false. */
  icons?: false | QueryBarIcons | undefined;
  /** The levels the layout holds, in Group. */
  locked?: QueryStripAdditions | undefined;
  /** How every strip's menu searches and opens. */
  menus?: QueryMenuOptions | undefined;
  /** How one strip's menu searches and opens, in place of `menus`. */
  stripMenus?: Partial<Record<QueryBarStripName, QueryMenuOptions>> | undefined;
  /** The strips drawn, in order; every one without it. */
  strips?: readonly QueryBarStripName[] | undefined;
}

/** What the strips of how results are shown draw beside the query. */
export type PresentationParts = Pick<
  PresentationStripsProperties,
  "displayRows" | "icons" | "toHref"
>;

/** What one strip draws beside the query. */
export interface StripParts {
  facets: QueryStripAdditions | undefined;
  hint: string | undefined;
  icon: QueryBarStripProperties["icon"];
  menus: QueryMenuOptions | undefined;
}

/**
 * What each strip of the bar draws.
 */
export interface UseBarStripsResult {
  /** The strips the page leaves out. */
  hidden: QueryBarStripName[];
  presentation: PresentationParts;
  /** The page's facets, menus, icon and tooltip of one strip. */
  toStripParts: (name: QueryBarStripName) => StripParts;
}
