import type {
  QueryFilterRule,
  QuerySortFacet,
  QueryState,
} from "../../../query-link/components/query-language/query-language.types";
import type {
  QueryCatalogLimits,
  QueryCatalogLink,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🏷️ Types

/** A root, attribute or value, shaped as every API returns it. */
export interface Attribute {
  count?: null | number | undefined;
  /** What a required filter on it starts as. */
  defaultFilter?:
    | null
    | Pick<QueryFilterRule, "operator" | "values">
    | undefined;
  /** The sizes it is grouped by, each slug a facet of its own. */
  groupingSteps?: readonly AttributeStep[] | undefined;
  icon?: null | string | undefined;
  isDisabled: boolean;
  isFilterable: boolean;
  isFilteringRequired: boolean;
  isGroupable: boolean;
  isGroupingRequired?: boolean | undefined;
  isMultivalued: boolean;
  /** Whether Select offers it. */
  isSelectable: boolean;
  /** Whether items come with it unpicked. */
  isSelectingDefault?: boolean | null | undefined;
  isSortable: boolean;
  link?: null | string | undefined;
  /** More references, beside `link`. */
  links?: readonly QueryCatalogLink[] | undefined;
  name: string;
  note: string;
  /** The comparisons it accepts. */
  operators?: readonly string[] | undefined;
  /** Its place under each parent. */
  parents: readonly { order: number; slug: string }[];
  /** The attributes each of its headings has one value of. */
  properties?: null | readonly string[] | undefined;
  /** The heading a value is listed under. */
  section?: null | string | undefined;
  slug: string;
  valueType?:
    | "CATEGORY"
    | "DATE"
    | "DURATION"
    | "NUMBER"
    | "PERIOD"
    | "TEXT"
    | null
    | undefined;
}

/** What a tick or clear is over, and where. */
export interface AttributeChange extends AttributePick {
  /** The attributes whose own filters a ticked root takes the place of. */
  absorbed: ReadonlySet<string>;
  /** Whether the box is ticked whole, so that the change clears it. */
  isOn: boolean;
  targets: ReadonlySet<string>;
  /** The values each rule ticks. */
  ticks: ReadonlyMap<QueryFilterRule, readonly string[]>;
}

/** One comparison a filter's select offers. */
export interface AttributeComparison {
  condition: Pick<QueryFilterRule, "negated" | "operator">;
  /** Whether it takes two ends. */
  isRanged: boolean;
  label: string;
  value: string;
}

/** A facet and the attributes it stands for. */
export interface AttributeFacet {
  facet: QuerySortFacet;
  members: readonly { field: string; slug: string }[];
}

/** The attributes looked up once, for every row a menu draws. */
export interface AttributeIndex {
  attributes: ReadonlyMap<string, MenuAttribute>;
  /** Each parent's children, in menu order. */
  children: ReadonlyMap<string, readonly Attribute[]>;
  /** What each box stands for; a slug missing here has no box. */
  covered: Readonly<
    Record<AttributeStrip, ReadonlyMap<string, readonly string[]>>
  >;
  /** What opens in Select: whatever holds anything it offers. */
  holders: ReadonlySet<string>;
  /** The attributes whose values are typed or picked as days, not listed. */
  inputs: ReadonlySet<string>;
  /** Whether Select always keeps a pick. */
  isSelectingRequired: boolean;
  /** What each strip lists. */
  offered: Readonly<Record<AttributeStrip, ReadonlySet<string>>>;
  /**
   * The attribute each step with ready-made ranges belongs to, but for a slug
   * an attribute has, which is what a filter names.
   */
  ranged: ReadonlyMap<string, string>;
  roots: readonly Attribute[];
  /** The attribute each grouping step belongs to. */
  steps: ReadonlyMap<string, string>;
}

/** Values joining the filter at a place. */
export interface AttributeJoin {
  at: number;
  either: string | undefined;
  field: string;
  targets: ReadonlySet<string>;
}

/** A ticked box's place: its root, then its attribute, then its value. */
export interface AttributePick {
  /** The filter being edited; none edits those that must all match. */
  either?: string | undefined;
  path: readonly string[];
}

/** What a row tells its menu. */
export interface AttributeRowActions {
  /** Focuses a column before; below the first is the search box. */
  onBack: (level: number) => void;
  /** Told a focused row is going. */
  onLost: (level: number) => void;
  /** Opens a row, and with `byKey` moves into what it opens. */
  onOpen: (row: AttributeRowModel, byKey: boolean) => void;
  onTick: (row: AttributeRowModel) => void;
}

/** One row as drawn, in a column or among search results. */
export interface AttributeRowModel {
  attribute: Attribute;
  /** How many are picked beneath a row that opens, or that its input is set. */
  beneath: "Set" | number | undefined;
  /** Why its box cannot be ticked, before any limit is tried. */
  blocked: string | undefined;
  /** Its box; none draws none. */
  box: BoxState | undefined;
  /** The heading drawn above it, where a value starts a section. */
  heading?: string | undefined;
  isDisabled: boolean;
  /** Whether it is open; undefined for a row that does not open. */
  isExpanded: boolean | undefined;
  /** Whether its box picks the row itself, not what it holds. */
  isOwnBox?: boolean | undefined;
  /** The slugs from its root to itself. */
  path: readonly string[];
  /** Its facet's place in the grouping or sorting order. */
  place: number | undefined;
  /** The names above it, among search results. */
  trail: string | undefined;
}

/** A size an attribute is grouped by. */
export interface AttributeStep {
  /** Its ready-made ranges, which Filter ticks. */
  buckets?: null | readonly { name: string; slug: string }[] | undefined;
  name: string;
  slug: string;
}

/** A strip with an attribute menu. */
export type AttributeStrip = "filter" | "group" | "select" | "sort";

/** What every row is worked out from. */
export interface AttributeView {
  either: string | undefined;
  failed: ReadonlySet<string>;
  index: AttributeIndex;
  /** Whether the rest of the attributes are on their way. */
  isLoading?: boolean | undefined;
  limits: QueryCatalogLimits | undefined;
  loading: ReadonlySet<string>;
  picked: ReadonlySet<string>;
  /** Each picked attribute's and facet's place in the order. */
  places: ReadonlyMap<string, number>;
  query: QueryState;
  strip: AttributeStrip;
}

/** How a box is drawn. */
export type BoxState = "off" | "on" | "partial";

/** A strip whose picks are facets in order; Filter's are rules. */
export type FacetStrip = Exclude<AttributeStrip, "filter">;

/** An attribute with what the bar works out about picking it. */
export interface MenuAttribute extends Attribute {
  /** Its icon ready drawn, such as a metric's. */
  glyph?: ReactNode;
  /** The default grouping's one facet while it stands, which has no Remove. */
  isLoneDefault?: boolean | undefined;
  /** Whether Select always keeps a pick. */
  isSelectingRequired?: boolean | undefined;
  /** A root Sort gives no box: its attributes are picked one at a time. */
  isSortHeading?: boolean | undefined;
  /** The sorts that picking it takes the place of. */
  replaces?: readonly string[] | undefined;
  /** The standing default sort, which only reverses, and whether it can be reversed. */
  standing?: undefined | { canReverse: boolean };
}

/** Draws a typed attribute's comparison and inputs: numbers, text, days. */
export type RenderValuePanel = (binding: ValuePanelBinding) => ReactNode;

/** The typed attribute filtered, the query, and what writes it. */
export interface ValuePanelBinding {
  attribute: Attribute;
  className?: string | undefined;
  /** The filter edited; none edits those that must all match. */
  either?: string | undefined;
  /** Where the values the attribute lists of its own are looked up. */
  index: AttributeIndex;
  limits?: QueryCatalogLimits | undefined;
  onChange: (query: QueryState) => void;
  query: QueryState;
  /** The icon a value's slug stands for. */
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
}
