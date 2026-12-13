import { graphql, type GraphQLResponseResolver, type RequestHandlerOptions } from 'msw'
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** How a filter group joins the conditions and groups in it. */
export type EventFilterCombinator =
  | 'AND'
  | 'OR';

export type EventFilterGroupInput = {
  combinator: EventFilterCombinator;
  /** The groups nested in this one. */
  groups?: Array<EventFilterGroupInput> | null | undefined;
  /** The conditions of this group. */
  rules?: Array<EventFilterRuleInput> | null | undefined;
};

export type EventFilterRuleInput = {
  /** The operator, one of the FilterOperator values. */
  filterOperator: FilterOperator;
  /** Keeps the events the condition does not hold for instead. */
  negated?: boolean | null | undefined;
  /** The field's id as its path: tag:<root tag id> for a tag root, or date, weekday, hour, duration, duration-minutes, temporality or text. */
  path: Array<string>;
  /** What the rule compares with: the tag ids or bucket names to pick from, the two ends of a range, or the one number or text, each written as text. */
  values?: Array<string> | null | undefined;
};

export type EventGroupExtrasInput = {
  /** The table's column ids: a base column, a tag root or a tag. Each group counts the distinct values it shows in each, in this order. */
  columns?: Array<string> | null | undefined;
  /** With metrics, also computes them over the days of equal length right before the date rule's, as each value's previous; a group only those days had is returned with no events. */
  compareToPrevious?: boolean | null | undefined;
  /** Counts each group's events on every local day they cover. */
  days?: boolean | null | undefined;
  /** The slugs of the metrics each group carries the values of, as the metricCatalog query lists them, with the child tags of a group the grouping does not split as previews. */
  metrics?: Array<string> | null | undefined;
  /** Restricts the unique-tags metric to the tags beneath this tag, which itself is not counted. */
  tagRoot?: string | null | undefined;
};

export type EventGroupLevelInput = {
  /** For a tag root with no tags picked, how many levels beneath the root to group by: 1 for the root's children. A tag that ends above the depth stands for itself. Defaults to 1. */
  depth?: number | null | undefined;
  /** What to group by: tag:<root tag id> for a tag root, or year, month, week, day, weekday or hour from each event's start, the same with an end- prefix (end-month) from its end, or duration, in the zone it was observed in. */
  field: string;
  /** For a tag root, the id of the tag whose children to make a group of each, the root's own when absent. A tag beneath no event is no group, and an event with none of the children is in no group. */
  parent?: string | null | undefined;
  /** For a tag root, the ids of the tags to make a group of each, in place of the root's children or a depth. */
  tags?: Array<string> | null | undefined;
};

export type EventGroupingInput = {
  /** One more level, read like a grouping level and returned after them, for the field the events are colored by; it does not count toward the three levels. */
  colorBy?: EventGroupLevelInput | null | undefined;
  /** Up to three levels, outermost first, by tag root or by year, month, week, day, weekday, hour or duration. */
  levels?: Array<EventGroupLevelInput> | null | undefined;
};

/** The page of top-level rows wanted: groups when grouped, events otherwise. A page holds 1 to 1000 rows, 100 when no limit is given, and one past the last page is read as the last. */
export type EventPageInput = {
  /** Pages the events themselves even when grouped: each page holds consecutive events in the sort's order, answers no group tree, and each event keeps its group keys. */
  flat?: boolean | null | undefined;
  /** The most rows a page holds; the API's default when absent. */
  limit?: number | null | undefined;
  /** The page's place among the pages, from 1; the first when absent. */
  page?: number | null | undefined;
};

export type EventSelectionInput = {
  /** The columns wanted, of name, start, end and duration; an event comes back without the name or duration left out, and always with its start and end. Every column when absent. */
  columns?: Array<string> | null | undefined;
  /** The tags wanted, each a tag id or tag:<root tag id>; an event keeps only the tags beneath them, and none when the list is empty. Tags whose isSelectable flag is off are left out. Every tag when absent. */
  tags?: Array<string> | null | undefined;
};

export type EventSortLevelInput = {
  /** For the metric key, the slug of what to order by: name, count, duration, start or end. Other metrics are rejected on events and groups for now. */
  metric?: string | null | undefined;
  /** Which way to order, asc or desc; defaults to asc. */
  sortDirection?: SortDirection | null | undefined;
  /** What to order by: tag or metric. A tag sort with no tag orders groups by their own tag order. Events are ordered by name, start, end, duration and tag; groups by every one of those and count too. Group names are the headings the web shows. */
  sortKey: SortKey;
  /** For the tag key, tag:<root tag id> or the id of the tag whose children's order ranks the events; it must be sortable. Left out, groups are ordered by their own tag order. */
  tag?: string | null | undefined;
};

/** The operator a filter rule compares with. */
export type FilterOperator =
  | 'BETWEEN'
  | 'CONTAINS'
  | 'EQ'
  | 'GT'
  | 'GTE'
  | 'HAS_ALL_OF'
  | 'HAS_ANY_OF'
  | 'IS_ANY_OF'
  | 'IS_NONE_OF'
  | 'LT'
  | 'LTE'
  | 'NEQ'
  | 'NOT_BETWEEN'
  | 'NOT_CONTAINS';

/** What a value is measured in: a COUNT of events, a DURATION in minutes, an INSTANT in epoch milliseconds, or NONE, a ratio such as a percent from 0 to 100. */
export type MetricUnit =
  | 'COUNT'
  | 'DURATION'
  | 'INSTANT'
  | 'NONE';

export type MetricsInput = {
  /** Also computes every metric over the days of equal length right before the date rule's, to set as each value's previous. */
  compareToPrevious?: boolean | null | undefined;
  /** Keeps only the events that meet this nested AND/OR filter, whose top-level date rule names the days measured. */
  filter?: EventFilterGroupInput | null | undefined;
  /** The levels to group by, outermost first, as the events query reads them; each group holds its subgroups, one per level. */
  grouping?: Array<EventGroupLevelInput> | null | undefined;
  /** The slugs of the metrics to compute for the whole set and each group, as the metricCatalog query lists them, such as duration. */
  metrics: Array<string>;
  /** Restricts the unique-tags metric to the tags beneath this tag, which itself is not counted. */
  tagRoot?: string | null | undefined;
};

export type SkyfieldInput = {
  /** Hexadecimal color at the bottom of the background. */
  backgroundBottomColor?: string | null | undefined;
  /** Hexadecimal color at the top of the background. */
  backgroundTopColor?: string | null | undefined;
  /** Altitude at the bottom edge, from -45 to 89. Defaults to 0. */
  bottomAltitudeDegrees?: number | null | undefined;
  /** Figures to draw: constellation names such as ursa_major, or all, zodiac or none. Defaults to the zodiac. */
  constellations?: Array<string> | null | undefined;
  /** Draws the zoomed-out tuning view instead of the backdrop. */
  debug?: boolean | null | undefined;
  /** Draws the ecliptic, the Sun's path. Defaults to true. */
  ecliptic?: boolean | null | undefined;
  /** Hexadecimal color of the ecliptic. */
  eclipticColor?: string | null | undefined;
  /** Opacity of the ecliptic, from 0 to 1. Defaults to 0.12. */
  eclipticOpacity?: number | null | undefined;
  /** Width of the ecliptic in pixels, from 0 to 10. Defaults to 1. */
  eclipticWidth?: number | null | undefined;
  /** Faintest star drawn, from -2 to 12. Defaults to 6.5. */
  faintestMagnitude?: number | null | undefined;
  /** Pixel height of the area the SVG fills. */
  height: number;
  /** Observer latitude above 0 and up to 90, north positive. Defaults to 90. */
  latitudeDegrees?: number | null | undefined;
  /** Hexadecimal color of the figures. */
  lineColor?: string | null | undefined;
  /** Opacity of the figures, from 0 to 1. Defaults to 0.24. */
  lineOpacity?: number | null | undefined;
  /** Width of the figures in pixels, from 0 to 10. Defaults to 0.8. */
  lineWidth?: number | null | undefined;
  /** Observer longitude, east positive, from -360 to 360. Defaults to -74. */
  longitudeDegrees?: number | null | undefined;
  /** On-screen drift speed at the window center, up to 1000. Defaults to 3. */
  pixelsPerSecond?: number | null | undefined;
  /** Multiplier on dot size, up to 10. Defaults to 1. */
  starScale?: number | null | undefined;
  /** Draws the sky at its starting angle with no animation, for reduced motion. */
  still?: boolean | null | undefined;
  /** The moment the sky is drawn for, which sets its starting angle with the longitude. Defaults to now. */
  time?: string | null | undefined;
  /** Degrees of altitude shown, up to 90. Defaults to 90. */
  verticalFieldOfViewDegrees?: number | null | undefined;
  /** Pixel width of the area the SVG fills. */
  width: number;
};

/** Which way a sort level orders. */
export type SortDirection =
  | 'ASC'
  | 'DESC';

/** What a sort level orders by. */
export type SortKey =
  | 'METRIC'
  | 'TAG';

export type DatasetQueryVariables = Exact<{ [key: string]: never; }>;


export type DatasetQuery = { dataset: { count: number, end: string, start: string, timezone: string } | null };

export type DatasetFieldsFragment = { count: number, end: string, start: string, timezone: string };

export type EventGroupsQueryVariables = Exact<{
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  sort?: Array<EventSortLevelInput> | EventSortLevelInput | null | undefined;
}>;


export type EventGroupsQuery = { eventGroups: Array<{ id: string, children: Array<{ id: string, children: Array<{ id: string, children: Array<{ id: string, children: Array<{ id: string }> }> }> }> }> };

export type GroupOrderNodeFragment = { id: string };

export type EventsQueryVariables = Exact<{
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  sort?: Array<EventSortLevelInput> | EventSortLevelInput | null | undefined;
  select?: EventSelectionInput | null | undefined;
}>;


export type EventsQuery = { events: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> };

export type EventPageQueryVariables = Exact<{
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  sort?: Array<EventSortLevelInput> | EventSortLevelInput | null | undefined;
  select?: EventSelectionInput | null | undefined;
  page?: EventPageInput | null | undefined;
  parent?: string | null | undefined;
}>;


export type EventPageQuery = { eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, groups: Array<{ id: string, count: number, children: Array<{ id: string, count: number, children: Array<{ id: string, count: number, children: Array<{ id: string, count: number, children: Array<{ id: string, count: number }> }> }> }> }>, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } };

export type CalendarEventFieldsFragment = { note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> };

export type EventGroupKeyFieldsFragment = { key: string, label: string | null, rank: string | null, path: string | null };

export type EventTagFieldsFragment = { depth: number, id: string, name: string, path: string };

export type PageGroupNodeFragment = { id: string, count: number };

export type PageInfoFieldsFragment = { count: number, limit: number, page: number };

export type GroupPagesQueryVariables = Exact<{
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  sort?: Array<EventSortLevelInput> | EventSortLevelInput | null | undefined;
  select?: EventSelectionInput | null | undefined;
  parents?: Array<string> | string | null | undefined;
  depth?: number | null | undefined;
  page?: EventPageInput | null | undefined;
  extras?: EventGroupExtrasInput | null | undefined;
}>;


export type GroupPagesQuery = { eventGroupPages: Array<{ parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } }> };

export type GroupPageFieldsFragment = { parent: string | null, totalCount: number, pageInfo: { count: number, limit: number, page: number } };

export type GroupPageNodeFieldsFragment = { id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null };

export type GroupPageLevel0Fragment = { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } };

export type GroupPageLevel1Fragment = { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } };

export type GroupPageLevel2Fragment = { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } };

export type GroupPageLevel3Fragment = { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, childPage: { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } } | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } };

export type GroupPageLevel4Fragment = { parent: string | null, totalCount: number, nodes: Array<{ id: string, key: string | null, label: string, count: number, level: number, hasChildren: boolean, columnCounts: Array<number> | null, dayCounts: Array<{ day: string, count: number }> | null, values: Array<{ metric: string, previous: number | null, value: number | null }> | null, previews: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }> | null, eventPage: { totalCount: number, pageInfo: { count: number, limit: number, page: number }, nodes: Array<{ note: string, durationMinutes: number | null, end: string, id: string, start: string, startLocalDay: string, startLocalHour: number, name: string | null, timezone: string, groups: Array<Array<{ key: string, label: string | null, rank: string | null, path: string | null }>>, tags: Array<{ depth: number, id: string, name: string, path: string }> }> } | null }>, pageInfo: { count: number, limit: number, page: number } };

export type MetricCatalogQueryVariables = Exact<{ [key: string]: never; }>;


export type MetricCatalogQuery = { metricCatalog: { measures: Array<{ icon: string, name: string, note: string, slug: string, unit: MetricUnit }>, metrics: Array<{ additive: boolean, icon: string, measures: Array<string>, name: string, note: string, slug: string, unit: MetricUnit }> } };

export type MeasureFieldsFragment = { icon: string, name: string, note: string, slug: string, unit: MetricUnit };

export type MetricFieldsFragment = { additive: boolean, icon: string, measures: Array<string>, name: string, note: string, slug: string, unit: MetricUnit };

export type MetricsQueryVariables = Exact<{
  input: MetricsInput;
}>;


export type MetricsQuery = { metrics: { timezone: string, total: Array<{ metric: string, previous: number | null, value: number | null }>, groups: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }> } };

export type MetricValueFieldsFragment = { metric: string, previous: number | null, value: number | null };

export type MetricGroupFieldsFragment = { id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> };

export type MetricGroupLevel0Fragment = { id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> };

export type MetricGroupLevel1Fragment = { id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> };

export type MetricGroupLevel2Fragment = { id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> };

export type MetricGroupLevel3Fragment = { id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> };

export type MetricGroupLevel4Fragment = { id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, children: Array<{ id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> }>, values: Array<{ metric: string, previous: number | null, value: number | null }> };

export type MetricGroupLevel5Fragment = { id: string, isPreview: boolean, key: string | null, label: string, level: number, rank: string | null, path: string | null, values: Array<{ metric: string, previous: number | null, value: number | null }> };

export type SkyfieldQueryVariables = Exact<{
  input: SkyfieldInput;
}>;


export type SkyfieldQuery = { skyfield: { svg: string, measurements: { bottomAltitudeDegrees: number, fieldOfViewClamped: boolean, fieldOfViewLimitDegrees: number, periodSeconds: number, poleDistanceAboveScreen: number, realTimeMultiple: number, segmentsDrawn: number, starsDrawn: number, starsInCatalog: number, svgLength: number, topAltitudeDegrees: number, verticalFieldOfViewDegrees: number } } };

export type SkyfieldMeasurementsFieldsFragment = { bottomAltitudeDegrees: number, fieldOfViewClamped: boolean, fieldOfViewLimitDegrees: number, periodSeconds: number, poleDistanceAboveScreen: number, realTimeMultiple: number, segmentsDrawn: number, starsDrawn: number, starsInCatalog: number, svgLength: number, topAltitudeDegrees: number, verticalFieldOfViewDegrees: number };

export type TagRootsQueryVariables = Exact<{
  filter?: EventFilterGroupInput | null | undefined;
}>;


export type TagRootsQuery = { tagRoots: Array<{ icon: string | null, id: string, isDefaultGroup: boolean, isDerived: boolean, isFilterable: boolean, isGroupable: boolean, isSelectable: boolean, isSortable: boolean, name: string, note: string | null, values: Array<{ alsoUnder: Array<string>, count: number, depth: number, icon: string | null, id: string, isDefaultGroup: boolean, isFilterable: boolean, isGroupable: boolean, isSelectable: boolean, isSortable: boolean, name: string, note: string | null, path: string }> }> };

export type FacetFieldsFragment = { icon: string | null, id: string, isDefaultGroup: boolean, isDerived: boolean, isFilterable: boolean, isGroupable: boolean, isSelectable: boolean, isSortable: boolean, name: string, note: string | null, values: Array<{ alsoUnder: Array<string>, count: number, depth: number, icon: string | null, id: string, isDefaultGroup: boolean, isFilterable: boolean, isGroupable: boolean, isSelectable: boolean, isSortable: boolean, name: string, note: string | null, path: string }> };

export type FacetValueFieldsFragment = { alsoUnder: Array<string>, count: number, depth: number, icon: string | null, id: string, isDefaultGroup: boolean, isFilterable: boolean, isGroupable: boolean, isSelectable: boolean, isSortable: boolean, name: string, note: string | null, path: string };

export type ViewFieldsFragment = { description: string, id: string, name: string, filter: { combinator: EventFilterCombinator, groups: Array<{ combinator: EventFilterCombinator, groups: Array<{ combinator: EventFilterCombinator, rules: Array<{ negated: boolean | null, operator: string, path: Array<string>, values: Array<string> | null }> | null }> | null, rules: Array<{ negated: boolean | null, operator: string, path: Array<string>, values: Array<string> | null }> | null }> | null, rules: Array<{ negated: boolean | null, operator: string, path: Array<string>, values: Array<string> | null }> | null } };

export type FilterGroupFieldsFragment = { combinator: EventFilterCombinator, rules: Array<{ negated: boolean | null, operator: string, path: Array<string>, values: Array<string> | null }> | null };

export type ViewsQueryVariables = Exact<{ [key: string]: never; }>;


export type ViewsQuery = { defaultView: { description: string, id: string, name: string, filter: { combinator: EventFilterCombinator, groups: Array<{ combinator: EventFilterCombinator, groups: Array<{ combinator: EventFilterCombinator, rules: Array<{ negated: boolean | null, operator: string, path: Array<string>, values: Array<string> | null }> | null }> | null, rules: Array<{ negated: boolean | null, operator: string, path: Array<string>, values: Array<string> | null }> | null }> | null, rules: Array<{ negated: boolean | null, operator: string, path: Array<string>, values: Array<string> | null }> | null } } | null, views: Array<{ description: string, id: string, name: string, filter: { combinator: EventFilterCombinator, groups: Array<{ combinator: EventFilterCombinator, groups: Array<{ combinator: EventFilterCombinator, rules: Array<{ negated: boolean | null, operator: string, path: Array<string>, values: Array<string> | null }> | null }> | null, rules: Array<{ negated: boolean | null, operator: string, path: Array<string>, values: Array<string> | null }> | null }> | null, rules: Array<{ negated: boolean | null, operator: string, path: Array<string>, values: Array<string> | null }> | null } }> };


/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockDatasetQuery(
 *   ({ query, variables }) => {
 *     return HttpResponse.json({
 *       data: { dataset }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockDatasetQuery = (resolver: GraphQLResponseResolver<DatasetQuery, DatasetQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<DatasetQuery, DatasetQueryVariables>(
    'Dataset',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockEventGroupsQuery(
 *   ({ query, variables }) => {
 *     const { filter, grouping, sort } = variables;
 *     return HttpResponse.json({
 *       data: { eventGroups }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockEventGroupsQuery = (resolver: GraphQLResponseResolver<EventGroupsQuery, EventGroupsQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<EventGroupsQuery, EventGroupsQueryVariables>(
    'EventGroups',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockEventsQuery(
 *   ({ query, variables }) => {
 *     const { filter, grouping, sort, select } = variables;
 *     return HttpResponse.json({
 *       data: { events }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockEventsQuery = (resolver: GraphQLResponseResolver<EventsQuery, EventsQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<EventsQuery, EventsQueryVariables>(
    'Events',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockEventPageQuery(
 *   ({ query, variables }) => {
 *     const { filter, grouping, sort, select, page, parent } = variables;
 *     return HttpResponse.json({
 *       data: { eventPage }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockEventPageQuery = (resolver: GraphQLResponseResolver<EventPageQuery, EventPageQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<EventPageQuery, EventPageQueryVariables>(
    'EventPage',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockGroupPagesQuery(
 *   ({ query, variables }) => {
 *     const { filter, grouping, sort, select, parents, depth, page, extras } = variables;
 *     return HttpResponse.json({
 *       data: { eventGroupPages }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockGroupPagesQuery = (resolver: GraphQLResponseResolver<GroupPagesQuery, GroupPagesQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<GroupPagesQuery, GroupPagesQueryVariables>(
    'GroupPages',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockMetricCatalogQuery(
 *   ({ query, variables }) => {
 *     return HttpResponse.json({
 *       data: { metricCatalog }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockMetricCatalogQuery = (resolver: GraphQLResponseResolver<MetricCatalogQuery, MetricCatalogQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<MetricCatalogQuery, MetricCatalogQueryVariables>(
    'MetricCatalog',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockMetricsQuery(
 *   ({ query, variables }) => {
 *     const { input } = variables;
 *     return HttpResponse.json({
 *       data: { metrics }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockMetricsQuery = (resolver: GraphQLResponseResolver<MetricsQuery, MetricsQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<MetricsQuery, MetricsQueryVariables>(
    'Metrics',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockSkyfieldQuery(
 *   ({ query, variables }) => {
 *     const { input } = variables;
 *     return HttpResponse.json({
 *       data: { skyfield }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockSkyfieldQuery = (resolver: GraphQLResponseResolver<SkyfieldQuery, SkyfieldQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<SkyfieldQuery, SkyfieldQueryVariables>(
    'Skyfield',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockTagRootsQuery(
 *   ({ query, variables }) => {
 *     const { filter } = variables;
 *     return HttpResponse.json({
 *       data: { tagRoots }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockTagRootsQuery = (resolver: GraphQLResponseResolver<TagRootsQuery, TagRootsQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<TagRootsQuery, TagRootsQueryVariables>(
    'TagRoots',
    resolver,
    options
  )

/**
 * @param resolver A function that accepts [resolver arguments](https://mswjs.io/docs/api/graphql#resolver-argument) and must always return the instruction on what to do with the intercepted request. ([see more](https://mswjs.io/docs/concepts/response-resolver#resolver-instructions))
 * @param options Options object to customize the behavior of the mock. ([see more](https://mswjs.io/docs/api/graphql#handler-options))
 * @see https://mswjs.io/docs/basics/response-resolver
 * @example
 * mockViewsQuery(
 *   ({ query, variables }) => {
 *     return HttpResponse.json({
 *       data: { defaultView, views }
 *     })
 *   },
 *   requestOptions
 * )
 */
export const mockViewsQuery = (resolver: GraphQLResponseResolver<ViewsQuery, ViewsQueryVariables>, options?: RequestHandlerOptions) =>
  graphql.query<ViewsQuery, ViewsQueryVariables>(
    'Views',
    resolver,
    options
  )
