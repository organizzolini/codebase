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
  /** The page's place among the pages, from 1; the first when absent. */
  page?: number | null | undefined;
  /** The most rows a page holds; the API's default when absent. */
  size?: number | null | undefined;
};

export type SkyfieldInput = {
  /** Celestial bodies to place: body names such as sun or mars, or all or none. Defaults to none. */
  bodies?: Array<string> | null | undefined;
  /** Constellations to select: names such as ursa_major, or all, zodiac or none. Defaults to the zodiac. */
  constellations?: Array<string> | null | undefined;
  /** Faintest star returned, from -2 to 12. Defaults to 6.5. */
  faintestMagnitude?: number | null | undefined;
  /** Observer longitude, east positive, from -360 to 360. Defaults to -74. */
  longitudeDegrees?: number | null | undefined;
  /** Returns the catalog's stars. Defaults to true. */
  showStars?: boolean | null | undefined;
  /** Extends sign and wheel divisions across the entire sky like a pie. */
  signPie?: boolean | null | undefined;
  /** Zodiac signs to place along the ecliptic: sign names, all, decans, halves, or none. Defaults to none. */
  signs?: Array<string> | null | undefined;
  /** The moment of the sky, to the minute, which sets its angle with the longitude. Defaults to now. */
  time?: string | null | undefined;
  /** Wheel of the Year parts to place along the ecliptic: quarters, eighths, hexadecans, intervals, helios, all, or the active season's name. */
  wheel?: Array<string> | null | undefined;
};

export type SortLevelInput = {
  /** The slug to order by. */
  field: string;
  /** Which way to order. */
  order: SortOrder;
};

/** Which way a sort level orders. */
export type SortOrder = "ASCENDING" | "DESCENDING";

export type CalendarEventsQueryVariables = Exact<{
  filtering?: Array<FilterItemInput> | FilterItemInput | null | undefined;
  grouping?:
    | Array<Array<string> | string>
    | Array<string>
    | string
    | null
    | undefined;
  sorting?: Array<SortLevelInput> | SortLevelInput | null | undefined;
  selection?: Array<string> | string | null | undefined;
  pagination?: PaginationInput | null | undefined;
}>;

export type CalendarEventsQuery = {
  calendarEvents: {
    timezone: string;
    groupPage: {
      totalCount: number;
      pageInfo: { count: number; page: number; size: number };
      nodes: Array<{
        levels: Array<{ key: string | null; label: string }>;
        values: Array<{ field: string; value: number | null }>;
      }>;
    } | null;
    eventPage: {
      totalCount: number;
      pageInfo: { count: number; page: number; size: number };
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
  groupPage: {
    totalCount: number;
    pageInfo: { count: number; page: number; size: number };
    nodes: Array<{
      levels: Array<{ key: string | null; label: string }>;
      values: Array<{ field: string; value: number | null }>;
    }>;
  } | null;
  eventPage: {
    totalCount: number;
    pageInfo: { count: number; page: number; size: number };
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
  levels: Array<{ key: string | null; label: string }>;
  values: Array<{ field: string; value: number | null }>;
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

export type MetricValueFieldsFragment = { field: string; value: number | null };

export type PageInfoFieldsFragment = {
  count: number;
  page: number;
  size: number;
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
  includeSky?: boolean | null | undefined;
}>;

export type SkyfieldQuery = {
  skyfield: {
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
        name: string | null;
        rightAscensionHours: number;
      }>;
    }>;
    namedStars?: Array<{
      declinationDegrees: number;
      hipparcosNumber: number;
      name: string | null;
      rightAscensionHours: number;
    }>;
    sky?: {
      ecliptic: Array<Array<number>>;
      hexadecans: Array<Array<Array<number>>>;
      localSiderealDegrees: number;
      selectedConstellations: Array<string>;
      signBoundaries: Array<Array<Array<number>>>;
      signSubdivisions: Array<Array<Array<number>>>;
      activeSeasonArc: { color: string; points: Array<Array<number>> } | null;
      constellationBoundaries: Array<{
        firstConstellationId: string;
        points: Array<Array<number>>;
        secondConstellationId: string;
      }>;
      constellationSegments: Array<{
        designation: string;
        points: Array<Array<number>>;
      }>;
      seasonLabels: Array<{
        color: string;
        isActive: boolean;
        name: string;
        point: Array<number>;
        slug: string;
      }>;
      signLabels: Array<{ point: Array<number>; sign: string }>;
      solarApsides: Array<{
        color: string;
        name: string;
        point: Array<number>;
        slug: string;
      }>;
      stars: Array<{
        color: string;
        colorIndex: number;
        declinationDegrees: number;
        hipparcosNumber: number;
        magnitude: number;
        name: string | null;
        rightAscensionHours: number;
      }>;
      wheelDivisions: Array<{
        color: string;
        kind: string;
        labelPoint: Array<number>;
        name: string;
        points: Array<Array<number>>;
        slug: string;
      }>;
    };
  };
};

export type SkyfieldSkyFieldsFragment = {
  ecliptic: Array<Array<number>>;
  hexadecans: Array<Array<Array<number>>>;
  localSiderealDegrees: number;
  selectedConstellations: Array<string>;
  signBoundaries: Array<Array<Array<number>>>;
  signSubdivisions: Array<Array<Array<number>>>;
  activeSeasonArc: { color: string; points: Array<Array<number>> } | null;
  constellationBoundaries: Array<{
    firstConstellationId: string;
    points: Array<Array<number>>;
    secondConstellationId: string;
  }>;
  constellationSegments: Array<{
    designation: string;
    points: Array<Array<number>>;
  }>;
  seasonLabels: Array<{
    color: string;
    isActive: boolean;
    name: string;
    point: Array<number>;
    slug: string;
  }>;
  signLabels: Array<{ point: Array<number>; sign: string }>;
  solarApsides: Array<{
    color: string;
    name: string;
    point: Array<number>;
    slug: string;
  }>;
  stars: Array<{
    color: string;
    colorIndex: number;
    declinationDegrees: number;
    hipparcosNumber: number;
    magnitude: number;
    name: string | null;
    rightAscensionHours: number;
  }>;
  wheelDivisions: Array<{
    color: string;
    kind: string;
    labelPoint: Array<number>;
    name: string;
    points: Array<Array<number>>;
    slug: string;
  }>;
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
  selection?: Array<string> | string | null | undefined;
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
    section: string | null;
    values: Array<{
      count: number;
      icon: string | null;
      id: string;
      isDefaultGroup: boolean;
      isFilterable: boolean;
      isGroupable: boolean;
      isSelectable: boolean;
      isSortable: boolean;
      name: string;
      note: string | null;
      section: string | null;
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
  section: string | null;
  values: Array<{
    count: number;
    icon: string | null;
    id: string;
    isDefaultGroup: boolean;
    isFilterable: boolean;
    isGroupable: boolean;
    isSelectable: boolean;
    isSortable: boolean;
    name: string;
    note: string | null;
    section: string | null;
  }>;
};

export type FacetValueFieldsFragment = {
  count: number;
  icon: string | null;
  id: string;
  isDefaultGroup: boolean;
  isFilterable: boolean;
  isGroupable: boolean;
  isSelectable: boolean;
  isSortable: boolean;
  name: string;
  note: string | null;
  section: string | null;
};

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
          { kind: "Field", name: { kind: "Name", value: "page" } },
          { kind: "Field", name: { kind: "Name", value: "size" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<PageInfoFieldsFragment, unknown>;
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
          { kind: "Field", name: { kind: "Name", value: "field" } },
          { kind: "Field", name: { kind: "Name", value: "value" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MetricValueFieldsFragment, unknown>;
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
          {
            kind: "Field",
            name: { kind: "Name", value: "levels" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "key" } },
                { kind: "Field", name: { kind: "Name", value: "label" } },
              ],
            },
          },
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
          { kind: "Field", name: { kind: "Name", value: "field" } },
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
          { kind: "Field", name: { kind: "Name", value: "field" } },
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
          { kind: "Field", name: { kind: "Name", value: "page" } },
          { kind: "Field", name: { kind: "Name", value: "size" } },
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
          {
            kind: "Field",
            name: { kind: "Name", value: "levels" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "key" } },
                { kind: "Field", name: { kind: "Name", value: "label" } },
              ],
            },
          },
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
export const SkyfieldSkyFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "SkyfieldSkyFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SkyfieldSky" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "activeSeasonArc" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "color" } },
                { kind: "Field", name: { kind: "Name", value: "points" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "constellationBoundaries" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "firstConstellationId" },
                },
                { kind: "Field", name: { kind: "Name", value: "points" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "secondConstellationId" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "constellationSegments" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "designation" } },
                { kind: "Field", name: { kind: "Name", value: "points" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "ecliptic" } },
          { kind: "Field", name: { kind: "Name", value: "hexadecans" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "localSiderealDegrees" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "seasonLabels" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "color" } },
                { kind: "Field", name: { kind: "Name", value: "isActive" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "point" } },
                { kind: "Field", name: { kind: "Name", value: "slug" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "selectedConstellations" },
          },
          { kind: "Field", name: { kind: "Name", value: "signBoundaries" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "signLabels" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "point" } },
                { kind: "Field", name: { kind: "Name", value: "sign" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "signSubdivisions" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "solarApsides" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "color" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "point" } },
                { kind: "Field", name: { kind: "Name", value: "slug" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "stars" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "color" } },
                { kind: "Field", name: { kind: "Name", value: "colorIndex" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "declinationDegrees" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "hipparcosNumber" },
                },
                { kind: "Field", name: { kind: "Name", value: "magnitude" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "rightAscensionHours" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "wheelDivisions" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "color" } },
                { kind: "Field", name: { kind: "Name", value: "kind" } },
                { kind: "Field", name: { kind: "Name", value: "labelPoint" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "points" } },
                { kind: "Field", name: { kind: "Name", value: "slug" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<SkyfieldSkyFieldsFragment, unknown>;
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
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isDefaultGroup" } },
          { kind: "Field", name: { kind: "Name", value: "isFilterable" } },
          { kind: "Field", name: { kind: "Name", value: "isGroupable" } },
          { kind: "Field", name: { kind: "Name", value: "isSelectable" } },
          { kind: "Field", name: { kind: "Name", value: "isSortable" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "section" } },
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
          { kind: "Field", name: { kind: "Name", value: "section" } },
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
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isDefaultGroup" } },
          { kind: "Field", name: { kind: "Name", value: "isFilterable" } },
          { kind: "Field", name: { kind: "Name", value: "isGroupable" } },
          { kind: "Field", name: { kind: "Name", value: "isSelectable" } },
          { kind: "Field", name: { kind: "Name", value: "isSortable" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "section" } },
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
                name: { kind: "Name", value: "String" },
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
      name: { kind: "Name", value: "PageInfoFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "NumberedPageInfo" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "page" } },
          { kind: "Field", name: { kind: "Name", value: "size" } },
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
          { kind: "Field", name: { kind: "Name", value: "field" } },
          { kind: "Field", name: { kind: "Name", value: "value" } },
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
          {
            kind: "Field",
            name: { kind: "Name", value: "levels" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "key" } },
                { kind: "Field", name: { kind: "Name", value: "label" } },
              ],
            },
          },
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
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "includeSky" },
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
                              name: { kind: "Name", value: "name" },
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
                  name: { kind: "Name", value: "namedStars" },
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
                        name: { kind: "Name", value: "declinationDegrees" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "hipparcosNumber" },
                      },
                      { kind: "Field", name: { kind: "Name", value: "name" } },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "rightAscensionHours" },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "sky" },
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
                            name: { kind: "Name", value: "includeSky" },
                          },
                        },
                      ],
                    },
                  ],
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "SkyfieldSkyFields" },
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
      name: { kind: "Name", value: "SkyfieldSkyFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "SkyfieldSky" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "activeSeasonArc" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "color" } },
                { kind: "Field", name: { kind: "Name", value: "points" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "constellationBoundaries" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "firstConstellationId" },
                },
                { kind: "Field", name: { kind: "Name", value: "points" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "secondConstellationId" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "constellationSegments" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "designation" } },
                { kind: "Field", name: { kind: "Name", value: "points" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "ecliptic" } },
          { kind: "Field", name: { kind: "Name", value: "hexadecans" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "localSiderealDegrees" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "seasonLabels" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "color" } },
                { kind: "Field", name: { kind: "Name", value: "isActive" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "point" } },
                { kind: "Field", name: { kind: "Name", value: "slug" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "selectedConstellations" },
          },
          { kind: "Field", name: { kind: "Name", value: "signBoundaries" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "signLabels" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "point" } },
                { kind: "Field", name: { kind: "Name", value: "sign" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "signSubdivisions" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "solarApsides" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "color" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "point" } },
                { kind: "Field", name: { kind: "Name", value: "slug" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "stars" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "color" } },
                { kind: "Field", name: { kind: "Name", value: "colorIndex" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "declinationDegrees" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "hipparcosNumber" },
                },
                { kind: "Field", name: { kind: "Name", value: "magnitude" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "rightAscensionHours" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "wheelDivisions" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "color" } },
                { kind: "Field", name: { kind: "Name", value: "kind" } },
                { kind: "Field", name: { kind: "Name", value: "labelPoint" } },
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "points" } },
                { kind: "Field", name: { kind: "Name", value: "slug" } },
              ],
            },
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
                name: { kind: "Name", value: "String" },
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
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isDefaultGroup" } },
          { kind: "Field", name: { kind: "Name", value: "isFilterable" } },
          { kind: "Field", name: { kind: "Name", value: "isGroupable" } },
          { kind: "Field", name: { kind: "Name", value: "isSelectable" } },
          { kind: "Field", name: { kind: "Name", value: "isSortable" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "section" } },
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
          { kind: "Field", name: { kind: "Name", value: "section" } },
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
