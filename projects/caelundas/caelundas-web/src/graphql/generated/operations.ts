import type { TypedDocumentNode as DocumentNode } from "@graphql-typed-document-node/core";
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** The kind of values an attribute holds. */
export type AttributeValueType =
  | "CATEGORY"
  | "DATE"
  | "DURATION"
  | "NUMBER"
  | "PERIOD"
  | "TEXT";

/** How a filter condition compares its field with its values. */
export type ConditionOperator =
  | "ALL_OF"
  | "ANY"
  | "AT_LEAST"
  | "AT_MOST"
  | "BETWEEN"
  | "CONTAINS"
  | "GREATER_THAN"
  | "IS"
  | "LESS_THAN"
  | "MATCHES"
  | "MEANS"
  | "SIMILAR_TO"
  | "STARTS_WITH";

export type FilterConditionInput = {
  /** The field's slug. */
  field: string;
  /** How to compare. */
  operator: ConditionOperator;
  /** Each at most 256 characters. BETWEEN includes both ends, either empty when open. IS takes text or option slugs. ANY takes exceptions, possibly none. */
  values: Array<string>;
};

export type FilterNodeInput = {
  /** Every child must hold. */
  and?: Array<FilterNodeInput> | null | undefined;
  /** A comparison of a field. */
  condition?: FilterConditionInput | null | undefined;
  /** The child must not hold. */
  not?: FilterNodeInput | null | undefined;
  /** At least one child must hold. */
  or?: Array<FilterNodeInput> | null | undefined;
};

export type FilteringInput = {
  /** The root of the tree, at most 8 deep and 256 nodes, each condition value one more (a BETWEEN's none). */
  root: FilterNodeInput;
};

export type GroupingInput = {
  /** Group slugs, outermost first; at most 8. */
  levels: Array<string>;
};

/** What a value is measured in: a COUNT of events, a DURATION in minutes, an INSTANT in epoch milliseconds, or NONE, a ratio such as a percent from 0 to 100. */
export type MetricUnit = "COUNT" | "DURATION" | "INSTANT" | "NONE";

export type PaginationInput = {
  /** The page's place, from 1. */
  page: number;
  /** Rows per page, from 1 to 100. */
  size: number;
};

export type QueryInput = {
  filtering?: FilteringInput | null | undefined;
  grouping?: GroupingInput | null | undefined;
  pagination: PaginationInput;
  /** Filter slugs of the opened heading, from the top down; at most 8, and no more than the grouping levels. */
  path?: Array<string> | null | undefined;
  selecting?: SelectingInput | null | undefined;
  sorting?: SortingInput | null | undefined;
  viewing?: ViewingInput | null | undefined;
};

export type SelectingInput = {
  /** Attribute slugs to return; at most 128. */
  attributes: Array<string>;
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

export type SortingInput = {
  /** Sort levels, most significant first; at most 8. */
  levels: Array<SortLevelInput>;
};

export type ViewingInput = {
  /** The view's slug. */
  view: string;
};

export type AttributesQueryVariables = Exact<{
  filtering?: FilteringInput | null | undefined;
}>;

export type AttributesQuery = {
  attributes: {
    timezone: string;
    attributes: Array<{
      count: number | null;
      icon: string | null;
      isDisabled: boolean;
      isFilterable: boolean;
      isFilteringRequired: boolean;
      isGroupable: boolean;
      isGroupingDefault: boolean;
      isMultivalued: boolean;
      isSelectable: boolean;
      isSelectingDefault: boolean;
      isSortable: boolean;
      name: string;
      note: string;
      operators: Array<ConditionOperator>;
      section: string | null;
      slug: string;
      valueType: AttributeValueType | null;
      defaultFilter: {
        operator: ConditionOperator;
        values: Array<string>;
      } | null;
      groupingSteps: Array<{ name: string; slug: string }>;
      parents: Array<{ order: number; slug: string }>;
    }>;
  };
};

export type AttributeFieldsFragment = {
  count: number | null;
  icon: string | null;
  isDisabled: boolean;
  isFilterable: boolean;
  isFilteringRequired: boolean;
  isGroupable: boolean;
  isGroupingDefault: boolean;
  isMultivalued: boolean;
  isSelectable: boolean;
  isSelectingDefault: boolean;
  isSortable: boolean;
  name: string;
  note: string;
  operators: Array<ConditionOperator>;
  section: string | null;
  slug: string;
  valueType: AttributeValueType | null;
  defaultFilter: { operator: ConditionOperator; values: Array<string> } | null;
  groupingSteps: Array<{ name: string; slug: string }>;
  parents: Array<{ order: number; slug: string }>;
};

export type CalendarEventsQueryVariables = Exact<{
  query: QueryInput;
  metrics?: Array<string> | string | null | undefined;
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
        attributes: Array<{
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
      attributes: Array<{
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
  attributes: Array<{
    depth: number;
    id: string;
    name: string;
    names: Array<string>;
    path: string;
  }>;
};

export type EventAttributeFieldsFragment = {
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

export const AttributeFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AttributeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Attribute" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "count" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "defaultFilter" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "operator" } },
                { kind: "Field", name: { kind: "Name", value: "values" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "groupingSteps" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "slug" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "isDisabled" } },
          { kind: "Field", name: { kind: "Name", value: "isFilterable" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "isFilteringRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "isGroupable" } },
          { kind: "Field", name: { kind: "Name", value: "isGroupingDefault" } },
          { kind: "Field", name: { kind: "Name", value: "isMultivalued" } },
          { kind: "Field", name: { kind: "Name", value: "isSelectable" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "isSelectingDefault" },
          },
          { kind: "Field", name: { kind: "Name", value: "isSortable" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "operators" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "parents" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "order" } },
                { kind: "Field", name: { kind: "Name", value: "slug" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "section" } },
          { kind: "Field", name: { kind: "Name", value: "slug" } },
          { kind: "Field", name: { kind: "Name", value: "valueType" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AttributeFieldsFragment, unknown>;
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
export const EventAttributeFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "EventAttributeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEventAttribute" },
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
} as unknown as DocumentNode<EventAttributeFieldsFragment, unknown>;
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
            name: { kind: "Name", value: "attributes" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "EventAttributeFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "EventAttributeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEventAttribute" },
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
      name: { kind: "Name", value: "EventAttributeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEventAttribute" },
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
            name: { kind: "Name", value: "attributes" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "EventAttributeFields" },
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
export const AttributesDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Attributes" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "filtering" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "FilteringInput" },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "attributes" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "filtering" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "filtering" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "Field",
                  name: { kind: "Name", value: "attributes" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "AttributeFields" },
                      },
                    ],
                  },
                },
                { kind: "Field", name: { kind: "Name", value: "timezone" } },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "AttributeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "Attribute" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "count" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "defaultFilter" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "operator" } },
                { kind: "Field", name: { kind: "Name", value: "values" } },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "groupingSteps" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "name" } },
                { kind: "Field", name: { kind: "Name", value: "slug" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "icon" } },
          { kind: "Field", name: { kind: "Name", value: "isDisabled" } },
          { kind: "Field", name: { kind: "Name", value: "isFilterable" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "isFilteringRequired" },
          },
          { kind: "Field", name: { kind: "Name", value: "isGroupable" } },
          { kind: "Field", name: { kind: "Name", value: "isGroupingDefault" } },
          { kind: "Field", name: { kind: "Name", value: "isMultivalued" } },
          { kind: "Field", name: { kind: "Name", value: "isSelectable" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "isSelectingDefault" },
          },
          { kind: "Field", name: { kind: "Name", value: "isSortable" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "operators" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "parents" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "order" } },
                { kind: "Field", name: { kind: "Name", value: "slug" } },
              ],
            },
          },
          { kind: "Field", name: { kind: "Name", value: "section" } },
          { kind: "Field", name: { kind: "Name", value: "slug" } },
          { kind: "Field", name: { kind: "Name", value: "valueType" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<AttributesQuery, AttributesQueryVariables>;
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
            name: { kind: "Name", value: "query" },
          },
          type: {
            kind: "NonNullType",
            type: {
              kind: "NamedType",
              name: { kind: "Name", value: "QueryInput" },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "metrics" },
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
                name: { kind: "Name", value: "query" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "query" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "metrics" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "metrics" },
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
      name: { kind: "Name", value: "EventAttributeFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "CalendarEventAttribute" },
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
            name: { kind: "Name", value: "attributes" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "EventAttributeFields" },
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
