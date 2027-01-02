import type { QueryState } from "../../../query-link/components/query-language/query-language.types";
import type { QueryStripAdditions } from "../../../query-strip/query-strip.types";
import type { QueryBarIcons, QueryCatalogLimits } from "../../query-bar.types";
import type {
  Attribute,
  AttributeRowActions,
  AttributeStrip,
  AttributeView,
  RenderValuePanel,
} from "../attribute-menu/attribute-menu.types";
import type { FilterDateRange } from "../date-facet/date-facet.types";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// 🏷️ Types

/** The attributes, the query, and what the sheet's tabs share. */
export interface QuerySheetBinding {
  attributes: readonly Attribute[];
  /** Whether a facet has headings to close; offered without it. */
  canCollapse?: ((level: number) => boolean) | undefined;
  canExpand?: ((level: number) => boolean) | undefined;
  /** The date range, drawn first in Filter. */
  date?: FilterDateRange | undefined;
  /** The attributes whose values could not be read; a press asks again. */
  failedAttributes?: readonly string[] | undefined;
  /** What a page says of the grouping, above the Group list. */
  hint?: string | undefined;
  /** Whether the rest of the attributes are on their way. */
  isLoading?: boolean | undefined;
  limits?: QueryCatalogLimits | undefined;
  /** The attributes whose values are on their way. */
  loadingAttributes?: readonly string[] | undefined;
  /** The facets a page sets itself, drawn locked around those picked. */
  locked?: QueryStripAdditions | undefined;
  onChange: (query: QueryState) => void;
  /** Closes every heading of a grouping facet, counted from 0. */
  onCollapseAll?: ((level: number) => void) | undefined;
  /** Opens every drawn heading of a grouping facet, counted from 0. */
  onExpandAll?: ((level: number) => void) | undefined;
  /** Told of an attribute opened in Filter, to read its values. */
  onOpen?: ((slug: string) => void) | undefined;
  /** With its view's own filters filled in. */
  query: QueryState;
  /** Draws a typed attribute's inputs in Filter. */
  renderValuePanel: RenderValuePanel;
  /** The icon an attribute's slug stands for. */
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
}

/** A listed strip that draws itself: its name, setting and drawing. */
export interface QuerySheetEntry {
  icon?: LucideIcon | null | undefined;
  /** Listed behind the ellipsis alone, with no button on a phone's bar. */
  isListedOnly?: boolean | undefined;
  /** Leaves the page in view and in use beside it, as what it changes shows there. */
  keepsPage?: boolean | undefined;
  label: string;
  render: () => ReactNode;
  /** The strip it draws, for its place among them; a page's own come last. */
  strip?: keyof QueryBarIcons | undefined;
  value?: ReactNode;
}

/** An entry drawn because something outside the bar asked for it. */
export interface QuerySheetOpened {
  /** The entry's label. */
  entry: string;
  /** Told as the sheet turns from it or closes. */
  onClose: (() => void) | undefined;
}

/** One strip, as the bar's button and the list's row draw it. */
export interface QuerySheetRow extends Pick<
  QuerySheetEntry,
  "icon" | "isListedOnly" | "strip" | "value"
> {
  /** What it has picked; none draws no badge. */
  count: number;
  name: string;
  /** What a press opens. */
  view: QuerySheetView;
}

/** A sheet tab, or the list and its drawn entry. */
export type QuerySheetView =
  | { either?: string | undefined; menu: AttributeStrip }
  | {
      entry?: string | undefined;
      /** The row just left, which the list hands the focus back to. */
      left?: string | undefined;
      menu: "list";
    };

/** What every part of the attribute list reads and tells. */
export interface SheetListing extends Pick<
  QuerySheetBinding,
  "onChange" | "onOpen" | "renderValuePanel" | "toIcon"
> {
  actions: AttributeRowActions;
  /** Opens or shuts an attribute. */
  onToggle: (path: readonly string[], slug: string) => void;
  /** The attributes open, by path joined with "-". */
  opened: ReadonlySet<string>;
  view: AttributeView;
}

/** One pick: its query place, and a key moving keeps. */
export interface SheetPick {
  at: number;
  either: string | undefined;
  field: string;
  key: string;
}
