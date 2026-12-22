import type { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** How a filter group joins the conditions and groups in it. */
export type EventFilterCombinator = "AND" | "OR";

/** Either a filter rule (operator, optional field, values, negated) or a group (combinator, items, negated). */
export type FilterItemInput = {
  /** Group combinator joining items with AND or OR. */
  combinator?: EventFilterCombinator | null | undefined;
  /** Optional rule field: a calendar field, time period, or tag key without prefix. */
  field?: string | null | undefined;
  /** Child rules and groups when this item is a group. */
  items?: Array<FilterItemInput> | null | undefined;
  /** Negates this rule or group when true. */
  negated?: boolean | null | undefined;
  /** Comparison operator when this item is a rule. */
  operator?: FilterOperator | null | undefined;
  /** Rule operands such as tag keys, time keys, dates, or text. */
  values?: Array<string> | null | undefined;
};

/** The operator a filter rule compares with. */
export type FilterOperator =
  | "BETWEEN"
  | "CONTAINS"
  | "EQ"
  | "GT"
  | "GTE"
  | "IS_ANY_OF"
  | "IS_NONE_OF"
  | "LT"
  | "LTE"
  | "NEQ"
  | "NOT_BETWEEN"
  | "NOT_CONTAINS";

/** What a value is measured in: a COUNT of events, a DURATION in minutes, an INSTANT in epoch milliseconds, or NONE, a ratio such as a percent from 0 to 100. */
export type MetricUnit = "COUNT" | "DURATION" | "INSTANT" | "NONE";

/** One-based page number and page size from 1 to 1000 (default 100). */
export type PaginationInput = {
  /** The most rows a page holds; the API's default when absent. */
  limit?: number | null | undefined;
  /** The page's place among the pages, from 1; the first when absent. */
  page?: number | null | undefined;
};

/** Selects exactly one event column, tag key, or catalog metric slug. */
export type SelectionItemInput = {
  /** Event column to select: name, start, end, or duration. */
  column?: string | null | undefined;
  /** Catalog metric slug to measure. */
  metric?: string | null | undefined;
  /** Selectable tag key without prefix. */
  tag?: string | null | undefined;
};

export type SkyfieldInput = {
  /** Planetary aspects to draw between plotted bodies: aspect names, or all, major, minor, or none. Defaults to none. */
  aspects?: Array<string> | null | undefined;
  /** Hexadecimal color at the bottom of the background. */
  backgroundBottomColor?: string | null | undefined;
  /** Hexadecimal color at the top of the background. */
  backgroundTopColor?: string | null | undefined;
  /** Celestial bodies to plot: body names such as sun or mars, or all or none. Defaults to none. */
  bodies?: Array<string> | null | undefined;
  /** Altitude at the bottom edge, from -45 to 89. Defaults to 0. */
  bottomAltitudeDegrees?: number | null | undefined;
  /** Draws the IAU constellation borders of the figures chosen by constellations. Defaults to false. */
  boundaries?: boolean | null | undefined;
  /** Hexadecimal color of the borders. */
  boundaryColor?: string | null | undefined;
  /** Opacity of the borders, from 0 to 1. Defaults to 0.24. */
  boundaryOpacity?: number | null | undefined;
  /** Width of the borders in pixels, from 0 to 10. Defaults to 0.8. */
  boundaryWidth?: number | null | undefined;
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
  /** Draws the full sky dome around the pole for interactive exploration. */
  fullDome?: boolean | null | undefined;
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
  /** Draws the constellation figures. Defaults to true. */
  lines?: boolean | null | undefined;
  /** Observer longitude, east positive, from -360 to 360. Defaults to -74. */
  longitudeDegrees?: number | null | undefined;
  /** On-screen drift speed at the window center, up to 1000. Defaults to 3. */
  pixelsPerSecond?: number | null | undefined;
  /** Draws catalog stars on the skyfield. Defaults to true. */
  showStars?: boolean | null | undefined;
  /** Extends zodiac sign boundary divisions across the entire skyfield like a pie. */
  signPie?: boolean | null | undefined;
  /** Zodiac signs whose perpendicular ecliptic boundaries and glyphs to draw: sign names, or all or none. Defaults to none. */
  signs?: Array<string> | null | undefined;
  /** Multiplier on dot size, up to 10. Defaults to 1. */
  starScale?: number | null | undefined;
  /** Draws the sky at its starting angle with no animation, for reduced motion. */
  still?: boolean | null | undefined;
  /** The moment the sky is drawn for, which sets its starting angle with the longitude. Defaults to now. */
  time?: string | null | undefined;
  /** Degrees of altitude shown, up to 90. Defaults to 90. */
  verticalFieldOfViewDegrees?: number | null | undefined;
  /** Wheel of the Year pie divisions to draw along the ecliptic (quarters, eighths, hexadecans, helios, or active season slug). */
  wheel?: Array<string> | null | undefined;
  /** Pixel width of the area the SVG fills. */
  width: number;
};

/** Which way a sort level orders. */
export type SortDirection = "ASC" | "DESC";

/** What a sort level orders by. */
export type SortKey = "METRIC" | "TAG";

/** One sort level by tag or metric, with optional ascending or descending direction. */
export type SortLevelInput = {
  /** Metric slug to sort by when sortKey is METRIC (reserved or catalog slug). */
  metric?: string | null | undefined;
  /** Sort direction, ASC or DESC; defaults to ASC. */
  sortDirection?: SortDirection | null | undefined;
  /** Whether this level orders by TAG or METRIC. */
  sortKey: SortKey;
  /** Tag key without prefix when sortKey is TAG; omit for group tag order. */
  tag?: string | null | undefined;
};

export type CalendarEventsQueryVariables = Exact<{
  filtering?: Array<FilterItemInput> | FilterItemInput | null | undefined;
  grouping?:
    | Array<Array<string> | string>
    | Array<string>
    | string
    | null
    | undefined;
  sorting?: Array<SortLevelInput> | SortLevelInput | null | undefined;
  selection?: Array<SelectionItemInput> | SelectionItemInput | null | undefined;
  pagination?: PaginationInput | null | undefined;
}>;

export type CalendarEventsQuery = {
  calendarEvents: {
    timezone: string;
    values: Array<{
      metric: string;
      previous: number | null;
      value: number | null;
    }>;
    groupPage: {
      totalCount: number;
      pageInfo: { count: number; limit: number; page: number };
      nodes: Array<{
        key: string | null;
        label: string;
        values: Array<{
          metric: string;
          previous: number | null;
          value: number | null;
        }>;
      }>;
    } | null;
    eventPage: {
      totalCount: number;
      pageInfo: { count: number; limit: number; page: number };
      nodes: Array<{
        note: string;
        durationMinutes: number | null;
        end: string | null;
        id: string;
        start: string | null;
        startLocalDay: string | null;
        startLocalHour: number | null;
        name: string | null;
        timezone: string;
        tags: Array<{
          depth: number;
          id: string;
          name: string;
          names: Array<string>;
          path: string;
        }>;
      }>;
    } | null;
  };
};

export type CalendarEventsResultFieldsFragment = {
  timezone: string;
  values: Array<{
    metric: string;
    previous: number | null;
    value: number | null;
  }>;
  groupPage: {
    totalCount: number;
    pageInfo: { count: number; limit: number; page: number };
    nodes: Array<{
      key: string | null;
      label: string;
      values: Array<{
        metric: string;
        previous: number | null;
        value: number | null;
      }>;
    }>;
  } | null;
  eventPage: {
    totalCount: number;
    pageInfo: { count: number; limit: number; page: number };
    nodes: Array<{
      note: string;
      durationMinutes: number | null;
      end: string | null;
      id: string;
      start: string | null;
      startLocalDay: string | null;
      startLocalHour: number | null;
      name: string | null;
      timezone: string;
      tags: Array<{
        depth: number;
        id: string;
        name: string;
        names: Array<string>;
        path: string;
      }>;
    }>;
  } | null;
};

export type CalendarGroupFieldsFragment = {
  key: string | null;
  label: string;
  values: Array<{
    metric: string;
    previous: number | null;
    value: number | null;
  }>;
};

export type CalendarEventFieldsFragment = {
  note: string;
  durationMinutes: number | null;
  end: string | null;
  id: string;
  start: string | null;
  startLocalDay: string | null;
  startLocalHour: number | null;
  name: string | null;
  timezone: string;
  tags: Array<{
    depth: number;
    id: string;
    name: string;
    names: Array<string>;
    path: string;
  }>;
};

export type EventTagFieldsFragment = {
  depth: number;
  id: string;
  name: string;
  names: Array<string>;
  path: string;
};

export type MetricValueFieldsFragment = {
  metric: string;
  previous: number | null;
  value: number | null;
};

export type PageInfoFieldsFragment = {
  count: number;
  limit: number;
  page: number;
};

export type MetricsQueryVariables = Exact<{ [key: string]: never }>;

export type MetricsQuery = {
  metrics: {
    measures: Array<{
      icon: string;
      name: string;
      note: string;
      slug: string;
      unit: MetricUnit;
    }>;
    metrics: Array<{
      additive: boolean;
      icon: string;
      measures: Array<string>;
      name: string;
      note: string;
      slug: string;
      unit: MetricUnit;
    }>;
  };
};

export type MeasureFieldsFragment = {
  icon: string;
  name: string;
  note: string;
  slug: string;
  unit: MetricUnit;
};

export type MetricFieldsFragment = {
  additive: boolean;
  icon: string;
  measures: Array<string>;
  name: string;
  note: string;
  slug: string;
  unit: MetricUnit;
};

export type SkyfieldQueryVariables = Exact<{
  input: SkyfieldInput;
  includeDetails?: boolean | null | undefined;
}>;

export type SkyfieldQuery = {
  skyfield: {
    svg: string;
    bodies?: Array<{
      color: string;
      declinationDegrees: number;
      eclipticLongitudeDegrees: number;
      glyph: string;
      name: string;
      radius: number;
      rightAscensionHours: number;
      signDegrees: number;
      signName: string;
      slug: string;
    }>;
    constellations?: Array<{
      brightestMagnitude: number | null;
      designation: string;
      edgeCount: number;
      faintestMagnitude: number | null;
      isZodiac: boolean;
      name: string;
      starCount: number;
      stars: Array<{
        colorIndex: number;
        declinationDegrees: number;
        hipparcosNumber: number;
        magnitude: number;
        rightAscensionHours: number;
      }>;
    }>;
    measurements: {
      bottomAltitudeDegrees: number;
      fieldOfViewClamped: boolean;
      fieldOfViewLimitDegrees: number;
      periodSeconds: number;
      poleDistanceAboveScreen: number;
      realTimeMultiple: number;
      segmentsDrawn: number;
      starsDrawn: number;
      starsInCatalog: number;
      svgLength: number;
      topAltitudeDegrees: number;
      verticalFieldOfViewDegrees: number;
    };
  };
};

export type SkyfieldMeasurementsFieldsFragment = {
  bottomAltitudeDegrees: number;
  fieldOfViewClamped: boolean;
  fieldOfViewLimitDegrees: number;
  periodSeconds: number;
  poleDistanceAboveScreen: number;
  realTimeMultiple: number;
  segmentsDrawn: number;
  starsDrawn: number;
  starsInCatalog: number;
  svgLength: number;
  topAltitudeDegrees: number;
  verticalFieldOfViewDegrees: number;
};

export type TagsQueryVariables = Exact<{
  filtering?: Array<FilterItemInput> | FilterItemInput | null | undefined;
  grouping?:
    | Array<Array<string> | string>
    | Array<string>
    | string
    | null
    | undefined;
  sorting?: Array<SortLevelInput> | SortLevelInput | null | undefined;
  selection?: Array<SelectionItemInput> | SelectionItemInput | null | undefined;
  pagination?: PaginationInput | null | undefined;
}>;

export type TagsQuery = {
  tags: Array<{
    icon: string | null;
    id: string;
    isDefaultGroup: boolean;
    isDerived: boolean;
    isFilterable: boolean;
    isGroupable: boolean;
    isSelectable: boolean;
    isSortable: boolean;
    name: string;
    note: string | null;
    values: Array<{
      parents: Array<string>;
      count: number;
      depth: number;
      icon: string | null;
      id: string;
      isDefaultGroup: boolean;
      isFilterable: boolean;
      isGroupable: boolean;
      isSelectable: boolean;
      isSortable: boolean;
      name: string;
      names: Array<string>;
      note: string | null;
      path: string;
    }>;
  }>;
};

export type FacetFieldsFragment = {
  icon: string | null;
  id: string;
  isDefaultGroup: boolean;
  isDerived: boolean;
  isFilterable: boolean;
  isGroupable: boolean;
  isSelectable: boolean;
  isSortable: boolean;
  name: string;
  note: string | null;
  values: Array<{
    parents: Array<string>;
    count: number;
    depth: number;
    icon: string | null;
    id: string;
    isDefaultGroup: boolean;
    isFilterable: boolean;
    isGroupable: boolean;
    isSelectable: boolean;
    isSortable: boolean;
    name: string;
    names: Array<string>;
    note: string | null;
    path: string;
  }>;
};

export type FacetValueFieldsFragment = {
  parents: Array<string>;
  count: number;
  depth: number;
  icon: string | null;
  id: string;
  isDefaultGroup: boolean;
  isFilterable: boolean;
  isGroupable: boolean;
  isSelectable: boolean;
  isSortable: boolean;
  name: string;
  names: Array<string>;
  note: string | null;
  path: string;
};

export const MetricValueFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricValueFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricValue" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "metric" } },
          { kind: "Field", name: { kind: "Name", value: "previous" } },
          { kind: "Field", name: { kind: "Name", value: "value" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MetricValueFieldsFragment, unknown>;
export const PageInfoFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "PageInfoFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "NumberedPageInfo" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "limit" } },
          { kind: "Field", name: { kind: "Name", value: "page" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<PageInfoFieldsFragment, unknown>;
export const CalendarGroupFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CalendarGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "values" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricValueFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricValueFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricValue" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "metric" } },
          { kind: "Field", name: { kind: "Name", value: "previous" } },
          { kind: "Field", name: { kind: "Name", value: "value" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<CalendarGroupFieldsFragment, unknown>;
export const EventTagFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "EventTagFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEventTag" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "depth" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "names" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<EventTagFieldsFragment, unknown>;
export const CalendarEventFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CalendarEventFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEvent" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "durationMinutes" } },
          { kind: "Field", name: { kind: "Name", value: "end" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "start" } },
          { kind: "Field", name: { kind: "Name", value: "startLocalDay" } },
          { kind: "Field", name: { kind: "Name", value: "startLocalHour" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "timezone" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "tags" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "EventTagFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "EventTagFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEventTag" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "depth" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "names" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<CalendarEventFieldsFragment, unknown>;
export const CalendarEventsResultFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CalendarEventsResultFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEventsResult" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "timezone" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "values" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricValueFields" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "groupPage" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "pageInfo" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "PageInfoFields" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "nodes" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "CalendarGroupFields" },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "eventPage" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "pageInfo" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "PageInfoFields" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "nodes" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "CalendarEventFields" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricValueFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricValue" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "metric" } },
          { kind: "Field", name: { kind: "Name", value: "previous" } },
          { kind: "Field", name: { kind: "Name", value: "value" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "EventTagFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEventTag" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "depth" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "names" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "PageInfoFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "NumberedPageInfo" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "limit" } },
          { kind: "Field", name: { kind: "Name", value: "page" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CalendarGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "values" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricValueFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CalendarEventFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEvent" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "durationMinutes" } },
          { kind: "Field", name: { kind: "Name", value: "end" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "start" } },
          { kind: "Field", name: { kind: "Name", value: "startLocalDay" } },
          { kind: "Field", name: { kind: "Name", value: "startLocalHour" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "timezone" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "tags" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "EventTagFields" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<CalendarEventsResultFieldsFragment, unknown>;
export const MeasureFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MeasureFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Measure" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "slug" } },
          { kind: "Field", name: { kind: "Name", value: "unit" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MeasureFieldsFragment, unknown>;
export const MetricFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Metric" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "additive" } },
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "measures" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "slug" } },
          { kind: "Field", name: { kind: "Name", value: "unit" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MetricFieldsFragment, unknown>;
export const SkyfieldMeasurementsFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SkyfieldMeasurementsFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SkyfieldMeasurements" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "bottomAltitudeDegrees" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "fieldOfViewClamped" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "fieldOfViewLimitDegrees" },
          },
          { kind: "Field", name: { kind: "Name", value: "periodSeconds" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "poleDistanceAboveScreen" },
          },
          { kind: "Field", name: { kind: "Name", value: "realTimeMultiple" } },
          { kind: "Field", name: { kind: "Name", value: "segmentsDrawn" } },
          { kind: "Field", name: { kind: "Name", value: "starsDrawn" } },
          { kind: "Field", name: { kind: "Name", value: "starsInCatalog" } },
          { kind: "Field", name: { kind: "Name", value: "svgLength" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "topAltitudeDegrees" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "verticalFieldOfViewDegrees" },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<SkyfieldMeasurementsFieldsFragment, unknown>;
export const FacetValueFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FacetValueFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventFacetValue" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "parents" } },
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "depth" } },
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isDefaultGroup" } },
          { kind: "Field", name: { kind: "Name", value: "isFilterable" } },
          { kind: "Field", name: { kind: "Name", value: "isGroupable" } },
          { kind: "Field", name: { kind: "Name", value: "isSelectable" } },
          { kind: "Field", name: { kind: "Name", value: "isSortable" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "names" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FacetValueFieldsFragment, unknown>;
export const FacetFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FacetFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventTagRoot" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isDefaultGroup" } },
          { kind: "Field", name: { kind: "Name", value: "isDerived" } },
          { kind: "Field", name: { kind: "Name", value: "isFilterable" } },
          { kind: "Field", name: { kind: "Name", value: "isGroupable" } },
          { kind: "Field", name: { kind: "Name", value: "isSelectable" } },
          { kind: "Field", name: { kind: "Name", value: "isSortable" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "values" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FacetValueFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FacetValueFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventFacetValue" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "parents" } },
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "depth" } },
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isDefaultGroup" } },
          { kind: "Field", name: { kind: "Name", value: "isFilterable" } },
          { kind: "Field", name: { kind: "Name", value: "isGroupable" } },
          { kind: "Field", name: { kind: "Name", value: "isSelectable" } },
          { kind: "Field", name: { kind: "Name", value: "isSortable" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "names" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FacetFieldsFragment, unknown>;
export const CalendarEventsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "CalendarEvents" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "filtering" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "FilterItemInput" },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "grouping" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "ListType",
                type: {
                  kind: "NonNullType",
                  type: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "String" },
                  },
                },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "sorting" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "SortLevelInput" },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "selection" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "SelectionItemInput" },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "pagination" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "PaginationInput" },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "calendarEvents" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "filtering" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "filtering" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "grouping" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "grouping" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "sorting" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "sorting" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "selection" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "selection" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "pagination" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "pagination" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "CalendarEventsResultFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricValueFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricValue" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "metric" } },
          { kind: "Field", name: { kind: "Name", value: "previous" } },
          { kind: "Field", name: { kind: "Name", value: "value" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "PageInfoFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "NumberedPageInfo" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "limit" } },
          { kind: "Field", name: { kind: "Name", value: "page" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CalendarGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "values" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricValueFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "EventTagFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEventTag" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "depth" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "names" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CalendarEventFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEvent" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "durationMinutes" } },
          { kind: "Field", name: { kind: "Name", value: "end" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "start" } },
          { kind: "Field", name: { kind: "Name", value: "startLocalDay" } },
          { kind: "Field", name: { kind: "Name", value: "startLocalHour" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "timezone" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "tags" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "EventTagFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "CalendarEventsResultFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEventsResult" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "timezone" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "values" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricValueFields" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "groupPage" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "pageInfo" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "PageInfoFields" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "nodes" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "CalendarGroupFields" },
                      },
                    ],
                  },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "eventPage" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "totalCount" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "pageInfo" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "PageInfoFields" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "nodes" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "CalendarEventFields" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<CalendarEventsQuery, CalendarEventsQueryVariables>;
export const MetricsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Metrics" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "metrics" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "measures" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "MeasureFields" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "metrics" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "MetricFields" },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MeasureFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Measure" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "slug" } },
          { kind: "Field", name: { kind: "Name", value: "unit" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Metric" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "additive" } },
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "measures" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "slug" } },
          { kind: "Field", name: { kind: "Name", value: "unit" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MetricsQuery, MetricsQueryVariables>;
export const SkyfieldDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Skyfield" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "input" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "SkyfieldInput" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "includeDetails" },
          },
          type: { kind: "NamedType", name: { kind: "Name", value: "Boolean" } },
          defaultValue: { kind: "BooleanValue", value: false },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "skyfield" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "input" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "input" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "svg" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "bodies" },
                  directives: [
                    {
                      kind: "Directive",
                      name: { kind: "Name", value: "include" },
                      arguments: [
                        {
                          kind: "Argument",
                          name: { kind: "Name", value: "if" },
                          value: {
                            kind: "Variable",
                            name: { kind: "Name", value: "includeDetails" },
                          },
                        },
                      ],
                    },
                  ],
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      { kind: "Field", name: { kind: "Name", value: "color" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "declinationDegrees" },
                      },
                      {
                        kind: "Field",
                        name: {
                          kind: "Name",
                          value: "eclipticLongitudeDegrees",
                        },
                      },
                      { kind: "Field", name: { kind: "Name", value: "glyph" } },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "radius" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "rightAscensionHours" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "signDegrees" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "signName" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "slug" } },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "constellations" },
                  directives: [
                    {
                      kind: "Directive",
                      name: { kind: "Name", value: "include" },
                      arguments: [
                        {
                          kind: "Argument",
                          name: { kind: "Name", value: "if" },
                          value: {
                            kind: "Variable",
                            name: { kind: "Name", value: "includeDetails" },
                          },
                        },
                      ],
                    },
                  ],
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "brightestMagnitude" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "designation" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "edgeCount" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "faintestMagnitude" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "isZodiac" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "starCount" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "stars" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "colorIndex" },
                            },
                            {
                              kind: "Field",
                              name: {
                                kind: "Name",
                                value: "declinationDegrees",
                              },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "hipparcosNumber" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "magnitude" },
                            },
                            {
                              kind: "Field",
                              name: {
                                kind: "Name",
                                value: "rightAscensionHours",
                              },
                            },
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "measurements" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: {
                          kind: "Name",
                          value: "SkyfieldMeasurementsFields",
                        },
                      },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SkyfieldMeasurementsFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SkyfieldMeasurements" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "bottomAltitudeDegrees" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "fieldOfViewClamped" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "fieldOfViewLimitDegrees" },
          },
          { kind: "Field", name: { kind: "Name", value: "periodSeconds" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "poleDistanceAboveScreen" },
          },
          { kind: "Field", name: { kind: "Name", value: "realTimeMultiple" } },
          { kind: "Field", name: { kind: "Name", value: "segmentsDrawn" } },
          { kind: "Field", name: { kind: "Name", value: "starsDrawn" } },
          { kind: "Field", name: { kind: "Name", value: "starsInCatalog" } },
          { kind: "Field", name: { kind: "Name", value: "svgLength" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "topAltitudeDegrees" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "verticalFieldOfViewDegrees" },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<SkyfieldQuery, SkyfieldQueryVariables>;
export const TagsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Tags" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "filtering" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "FilterItemInput" },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "grouping" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "ListType",
                type: {
                  kind: "NonNullType",
                  type: {
                    kind: "NamedType",
                    name: { kind: "Name", value: "String" },
                  },
                },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "sorting" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "SortLevelInput" },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "selection" },
          },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "SelectionItemInput" },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "pagination" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "PaginationInput" },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "tags" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "filtering" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "filtering" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "grouping" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "grouping" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "sorting" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "sorting" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "selection" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "selection" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "pagination" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "pagination" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FacetFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FacetValueFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventFacetValue" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "parents" } },
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "depth" } },
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isDefaultGroup" } },
          { kind: "Field", name: { kind: "Name", value: "isFilterable" } },
          { kind: "Field", name: { kind: "Name", value: "isGroupable" } },
          { kind: "Field", name: { kind: "Name", value: "isSelectable" } },
          { kind: "Field", name: { kind: "Name", value: "isSortable" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "names" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FacetFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventTagRoot" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isDefaultGroup" } },
          { kind: "Field", name: { kind: "Name", value: "isDerived" } },
          { kind: "Field", name: { kind: "Name", value: "isFilterable" } },
          { kind: "Field", name: { kind: "Name", value: "isGroupable" } },
          { kind: "Field", name: { kind: "Name", value: "isSelectable" } },
          { kind: "Field", name: { kind: "Name", value: "isSortable" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "values" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FacetValueFields" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<TagsQuery, TagsQueryVariables>;
