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

export type EventPageInput = {
  /** Pages the events themselves even when grouped: each page holds consecutive events in the sort's order, answers no group tree, and each event keeps its group keys. */
  flat?: boolean | null | undefined;
  /** The page's place among the pages, from 1; one past the last is read as the last. */
  number: number;
  /** How many top-level rows a page holds, 1 to 1000: groups when grouped, events otherwise. */
  size: number;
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
  | "BETWEEN"
  | "CONTAINS"
  | "EQ"
  | "GT"
  | "GTE"
  | "HAS_ALL_OF"
  | "HAS_ANY_OF"
  | "IS_ANY_OF"
  | "IS_NONE_OF"
  | "LT"
  | "LTE"
  | "NEQ"
  | "NOT_BETWEEN"
  | "NOT_CONTAINS";

/** What a value is measured in: a COUNT of events, a DURATION in minutes, an INSTANT in epoch milliseconds, or NONE, a ratio such as a percent from 0 to 100. */
export type MetricUnit = "COUNT" | "DURATION" | "INSTANT" | "NONE";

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
export type SortDirection = "ASC" | "DESC";

/** What a sort level orders by. */
export type SortKey = "METRIC" | "TAG";

export type DatasetQueryVariables = Exact<{ [key: string]: never }>;

export type DatasetQuery = {
  dataset: {
    count: number;
    end: string;
    start: string;
    timezone: string;
  } | null;
};

export type DatasetFieldsFragment = {
  count: number;
  end: string;
  start: string;
  timezone: string;
};

export type EventGroupsQueryVariables = Exact<{
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  sort?: Array<EventSortLevelInput> | EventSortLevelInput | null | undefined;
}>;

export type EventGroupsQuery = {
  eventGroups: Array<{
    id: string;
    children: Array<{
      id: string;
      children: Array<{
        id: string;
        children: Array<{ id: string; children: Array<{ id: string }> }>;
      }>;
    }>;
  }>;
};

export type GroupOrderNodeFragment = { id: string };

export type EventsQueryVariables = Exact<{
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  sort?: Array<EventSortLevelInput> | EventSortLevelInput | null | undefined;
  select?: EventSelectionInput | null | undefined;
}>;

export type EventsQuery = {
  events: Array<{
    note: string;
    durationMinutes: number | null;
    end: string;
    id: string;
    start: string;
    startLocalDay: string;
    startLocalHour: number;
    name: string | null;
    timezone: string;
    groups: Array<
      Array<{
        key: string;
        label: string | null;
        rank: string | null;
        path: string | null;
      }>
    >;
    tags: Array<{ depth: number; id: string; name: string; path: string }>;
  }>;
};

export type EventPageQueryVariables = Exact<{
  filter?: EventFilterGroupInput | null | undefined;
  grouping?: EventGroupingInput | null | undefined;
  sort?: Array<EventSortLevelInput> | EventSortLevelInput | null | undefined;
  select?: EventSelectionInput | null | undefined;
  page?: EventPageInput | null | undefined;
}>;

export type EventPageQuery = {
  eventPage: {
    total: number;
    page: { count: number; number: number; size: number };
    groups: Array<{
      id: string;
      count: number;
      children: Array<{
        id: string;
        count: number;
        children: Array<{
          id: string;
          count: number;
          children: Array<{
            id: string;
            count: number;
            children: Array<{ id: string; count: number }>;
          }>;
        }>;
      }>;
    }>;
    events: Array<{
      note: string;
      durationMinutes: number | null;
      end: string;
      id: string;
      start: string;
      startLocalDay: string;
      startLocalHour: number;
      name: string | null;
      timezone: string;
      groups: Array<
        Array<{
          key: string;
          label: string | null;
          rank: string | null;
          path: string | null;
        }>
      >;
      tags: Array<{ depth: number; id: string; name: string; path: string }>;
    }>;
  };
};

export type CalendarEventFieldsFragment = {
  note: string;
  durationMinutes: number | null;
  end: string;
  id: string;
  start: string;
  startLocalDay: string;
  startLocalHour: number;
  name: string | null;
  timezone: string;
  groups: Array<
    Array<{
      key: string;
      label: string | null;
      rank: string | null;
      path: string | null;
    }>
  >;
  tags: Array<{ depth: number; id: string; name: string; path: string }>;
};

export type EventGroupKeyFieldsFragment = {
  key: string;
  label: string | null;
  rank: string | null;
  path: string | null;
};

export type EventTagFieldsFragment = {
  depth: number;
  id: string;
  name: string;
  path: string;
};

export type PageGroupNodeFragment = { id: string; count: number };

export type PageInfoFieldsFragment = {
  count: number;
  number: number;
  size: number;
};

export type MetricCatalogQueryVariables = Exact<{ [key: string]: never }>;

export type MetricCatalogQuery = {
  metricCatalog: {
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

export type MetricsQueryVariables = Exact<{
  input: MetricsInput;
}>;

export type MetricsQuery = {
  metrics: {
    timezone: string;
    total: Array<{
      metric: string;
      previous: number | null;
      value: number | null;
    }>;
    groups: Array<{
      id: string;
      isPreview: boolean;
      key: string | null;
      label: string;
      level: number;
      rank: string | null;
      path: string | null;
      children: Array<{
        id: string;
        isPreview: boolean;
        key: string | null;
        label: string;
        level: number;
        rank: string | null;
        path: string | null;
        children: Array<{
          id: string;
          isPreview: boolean;
          key: string | null;
          label: string;
          level: number;
          rank: string | null;
          path: string | null;
          children: Array<{
            id: string;
            isPreview: boolean;
            key: string | null;
            label: string;
            level: number;
            rank: string | null;
            path: string | null;
            children: Array<{
              id: string;
              isPreview: boolean;
              key: string | null;
              label: string;
              level: number;
              rank: string | null;
              path: string | null;
              children: Array<{
                id: string;
                isPreview: boolean;
                key: string | null;
                label: string;
                level: number;
                rank: string | null;
                path: string | null;
                values: Array<{
                  metric: string;
                  previous: number | null;
                  value: number | null;
                }>;
              }>;
              values: Array<{
                metric: string;
                previous: number | null;
                value: number | null;
              }>;
            }>;
            values: Array<{
              metric: string;
              previous: number | null;
              value: number | null;
            }>;
          }>;
          values: Array<{
            metric: string;
            previous: number | null;
            value: number | null;
          }>;
        }>;
        values: Array<{
          metric: string;
          previous: number | null;
          value: number | null;
        }>;
      }>;
      values: Array<{
        metric: string;
        previous: number | null;
        value: number | null;
      }>;
    }>;
  };
};

export type MetricValueFieldsFragment = {
  metric: string;
  previous: number | null;
  value: number | null;
};

export type MetricGroupFieldsFragment = {
  id: string;
  isPreview: boolean;
  key: string | null;
  label: string;
  level: number;
  rank: string | null;
  path: string | null;
  values: Array<{
    metric: string;
    previous: number | null;
    value: number | null;
  }>;
};

export type MetricGroupLevel0Fragment = {
  id: string;
  isPreview: boolean;
  key: string | null;
  label: string;
  level: number;
  rank: string | null;
  path: string | null;
  children: Array<{
    id: string;
    isPreview: boolean;
    key: string | null;
    label: string;
    level: number;
    rank: string | null;
    path: string | null;
    children: Array<{
      id: string;
      isPreview: boolean;
      key: string | null;
      label: string;
      level: number;
      rank: string | null;
      path: string | null;
      children: Array<{
        id: string;
        isPreview: boolean;
        key: string | null;
        label: string;
        level: number;
        rank: string | null;
        path: string | null;
        children: Array<{
          id: string;
          isPreview: boolean;
          key: string | null;
          label: string;
          level: number;
          rank: string | null;
          path: string | null;
          children: Array<{
            id: string;
            isPreview: boolean;
            key: string | null;
            label: string;
            level: number;
            rank: string | null;
            path: string | null;
            values: Array<{
              metric: string;
              previous: number | null;
              value: number | null;
            }>;
          }>;
          values: Array<{
            metric: string;
            previous: number | null;
            value: number | null;
          }>;
        }>;
        values: Array<{
          metric: string;
          previous: number | null;
          value: number | null;
        }>;
      }>;
      values: Array<{
        metric: string;
        previous: number | null;
        value: number | null;
      }>;
    }>;
    values: Array<{
      metric: string;
      previous: number | null;
      value: number | null;
    }>;
  }>;
  values: Array<{
    metric: string;
    previous: number | null;
    value: number | null;
  }>;
};

export type MetricGroupLevel1Fragment = {
  id: string;
  isPreview: boolean;
  key: string | null;
  label: string;
  level: number;
  rank: string | null;
  path: string | null;
  children: Array<{
    id: string;
    isPreview: boolean;
    key: string | null;
    label: string;
    level: number;
    rank: string | null;
    path: string | null;
    children: Array<{
      id: string;
      isPreview: boolean;
      key: string | null;
      label: string;
      level: number;
      rank: string | null;
      path: string | null;
      children: Array<{
        id: string;
        isPreview: boolean;
        key: string | null;
        label: string;
        level: number;
        rank: string | null;
        path: string | null;
        children: Array<{
          id: string;
          isPreview: boolean;
          key: string | null;
          label: string;
          level: number;
          rank: string | null;
          path: string | null;
          values: Array<{
            metric: string;
            previous: number | null;
            value: number | null;
          }>;
        }>;
        values: Array<{
          metric: string;
          previous: number | null;
          value: number | null;
        }>;
      }>;
      values: Array<{
        metric: string;
        previous: number | null;
        value: number | null;
      }>;
    }>;
    values: Array<{
      metric: string;
      previous: number | null;
      value: number | null;
    }>;
  }>;
  values: Array<{
    metric: string;
    previous: number | null;
    value: number | null;
  }>;
};

export type MetricGroupLevel2Fragment = {
  id: string;
  isPreview: boolean;
  key: string | null;
  label: string;
  level: number;
  rank: string | null;
  path: string | null;
  children: Array<{
    id: string;
    isPreview: boolean;
    key: string | null;
    label: string;
    level: number;
    rank: string | null;
    path: string | null;
    children: Array<{
      id: string;
      isPreview: boolean;
      key: string | null;
      label: string;
      level: number;
      rank: string | null;
      path: string | null;
      children: Array<{
        id: string;
        isPreview: boolean;
        key: string | null;
        label: string;
        level: number;
        rank: string | null;
        path: string | null;
        values: Array<{
          metric: string;
          previous: number | null;
          value: number | null;
        }>;
      }>;
      values: Array<{
        metric: string;
        previous: number | null;
        value: number | null;
      }>;
    }>;
    values: Array<{
      metric: string;
      previous: number | null;
      value: number | null;
    }>;
  }>;
  values: Array<{
    metric: string;
    previous: number | null;
    value: number | null;
  }>;
};

export type MetricGroupLevel3Fragment = {
  id: string;
  isPreview: boolean;
  key: string | null;
  label: string;
  level: number;
  rank: string | null;
  path: string | null;
  children: Array<{
    id: string;
    isPreview: boolean;
    key: string | null;
    label: string;
    level: number;
    rank: string | null;
    path: string | null;
    children: Array<{
      id: string;
      isPreview: boolean;
      key: string | null;
      label: string;
      level: number;
      rank: string | null;
      path: string | null;
      values: Array<{
        metric: string;
        previous: number | null;
        value: number | null;
      }>;
    }>;
    values: Array<{
      metric: string;
      previous: number | null;
      value: number | null;
    }>;
  }>;
  values: Array<{
    metric: string;
    previous: number | null;
    value: number | null;
  }>;
};

export type MetricGroupLevel4Fragment = {
  id: string;
  isPreview: boolean;
  key: string | null;
  label: string;
  level: number;
  rank: string | null;
  path: string | null;
  children: Array<{
    id: string;
    isPreview: boolean;
    key: string | null;
    label: string;
    level: number;
    rank: string | null;
    path: string | null;
    values: Array<{
      metric: string;
      previous: number | null;
      value: number | null;
    }>;
  }>;
  values: Array<{
    metric: string;
    previous: number | null;
    value: number | null;
  }>;
};

export type MetricGroupLevel5Fragment = {
  id: string;
  isPreview: boolean;
  key: string | null;
  label: string;
  level: number;
  rank: string | null;
  path: string | null;
  values: Array<{
    metric: string;
    previous: number | null;
    value: number | null;
  }>;
};

export type SkyfieldQueryVariables = Exact<{
  input: SkyfieldInput;
}>;

export type SkyfieldQuery = {
  skyfield: {
    svg: string;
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

export type TagRootsQueryVariables = Exact<{
  filter?: EventFilterGroupInput | null | undefined;
}>;

export type TagRootsQuery = {
  tagRoots: Array<{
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
      alsoUnder: Array<string>;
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
    alsoUnder: Array<string>;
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
    note: string | null;
    path: string;
  }>;
};

export type FacetValueFieldsFragment = {
  alsoUnder: Array<string>;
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
  note: string | null;
  path: string;
};

export type ViewFieldsFragment = {
  description: string;
  id: string;
  name: string;
  filter: {
    combinator: EventFilterCombinator;
    groups: Array<{
      combinator: EventFilterCombinator;
      groups: Array<{
        combinator: EventFilterCombinator;
        rules: Array<{
          negated: boolean | null;
          operator: string;
          path: Array<string>;
          values: Array<string> | null;
        }> | null;
      }> | null;
      rules: Array<{
        negated: boolean | null;
        operator: string;
        path: Array<string>;
        values: Array<string> | null;
      }> | null;
    }> | null;
    rules: Array<{
      negated: boolean | null;
      operator: string;
      path: Array<string>;
      values: Array<string> | null;
    }> | null;
  };
};

export type FilterGroupFieldsFragment = {
  combinator: EventFilterCombinator;
  rules: Array<{
    negated: boolean | null;
    operator: string;
    path: Array<string>;
    values: Array<string> | null;
  }> | null;
};

export type ViewsQueryVariables = Exact<{ [key: string]: never }>;

export type ViewsQuery = {
  defaultView: {
    description: string;
    id: string;
    name: string;
    filter: {
      combinator: EventFilterCombinator;
      groups: Array<{
        combinator: EventFilterCombinator;
        groups: Array<{
          combinator: EventFilterCombinator;
          rules: Array<{
            negated: boolean | null;
            operator: string;
            path: Array<string>;
            values: Array<string> | null;
          }> | null;
        }> | null;
        rules: Array<{
          negated: boolean | null;
          operator: string;
          path: Array<string>;
          values: Array<string> | null;
        }> | null;
      }> | null;
      rules: Array<{
        negated: boolean | null;
        operator: string;
        path: Array<string>;
        values: Array<string> | null;
      }> | null;
    };
  } | null;
  views: Array<{
    description: string;
    id: string;
    name: string;
    filter: {
      combinator: EventFilterCombinator;
      groups: Array<{
        combinator: EventFilterCombinator;
        groups: Array<{
          combinator: EventFilterCombinator;
          rules: Array<{
            negated: boolean | null;
            operator: string;
            path: Array<string>;
            values: Array<string> | null;
          }> | null;
        }> | null;
        rules: Array<{
          negated: boolean | null;
          operator: string;
          path: Array<string>;
          values: Array<string> | null;
        }> | null;
      }> | null;
      rules: Array<{
        negated: boolean | null;
        operator: string;
        path: Array<string>;
        values: Array<string> | null;
      }> | null;
    };
  }>;
};

export const DatasetFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "DatasetFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventsDataset" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "end" } },
          { kind: "Field", name: { kind: "Name", value: "start" } },
          { kind: "Field", name: { kind: "Name", value: "timezone" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DatasetFieldsFragment, unknown>;
export const GroupOrderNodeFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "GroupOrderNode" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventGroupNode" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [{ kind: "Field", name: { kind: "Name", value: "id" } }],
      },
    },
  ],
} as unknown as DocumentNode<GroupOrderNodeFragment, unknown>;
export const EventGroupKeyFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "EventGroupKeyFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventGroupKey" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<EventGroupKeyFieldsFragment, unknown>;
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
            name: { kind: "Name", value: "groups" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "EventGroupKeyFields" },
                },
              ],
            },
          },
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
      name: { kind: "Name", value: "EventGroupKeyFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventGroupKey" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<CalendarEventFieldsFragment, unknown>;
export const PageGroupNodeFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "PageGroupNode" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventGroupNode" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "count" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<PageGroupNodeFragment, unknown>;
export const PageInfoFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "PageInfoFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventPageInfo" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "number" } },
          { kind: "Field", name: { kind: "Name", value: "size" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<PageInfoFieldsFragment, unknown>;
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
export const MetricGroupFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isPreview" } },
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "level" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
} as unknown as DocumentNode<MetricGroupFieldsFragment, unknown>;
export const MetricGroupLevel5FragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel5" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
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
      name: { kind: "Name", value: "MetricGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isPreview" } },
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "level" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
  ],
} as unknown as DocumentNode<MetricGroupLevel5Fragment, unknown>;
export const MetricGroupLevel4FragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel4" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel5" },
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
      name: { kind: "Name", value: "MetricGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isPreview" } },
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "level" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
      name: { kind: "Name", value: "MetricGroupLevel5" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MetricGroupLevel4Fragment, unknown>;
export const MetricGroupLevel3FragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel3" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel4" },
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
      name: { kind: "Name", value: "MetricGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isPreview" } },
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "level" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
      name: { kind: "Name", value: "MetricGroupLevel5" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel4" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel5" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MetricGroupLevel3Fragment, unknown>;
export const MetricGroupLevel2FragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel2" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel3" },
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
      name: { kind: "Name", value: "MetricGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isPreview" } },
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "level" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
      name: { kind: "Name", value: "MetricGroupLevel5" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel4" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel5" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel3" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel4" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MetricGroupLevel2Fragment, unknown>;
export const MetricGroupLevel1FragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel1" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel2" },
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
      name: { kind: "Name", value: "MetricGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isPreview" } },
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "level" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
      name: { kind: "Name", value: "MetricGroupLevel5" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel4" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel5" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel3" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel4" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel2" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel3" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MetricGroupLevel1Fragment, unknown>;
export const MetricGroupLevel0FragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel0" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel1" },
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
      name: { kind: "Name", value: "MetricGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isPreview" } },
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "level" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
      name: { kind: "Name", value: "MetricGroupLevel5" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel4" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel5" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel3" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel4" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel2" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel3" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel1" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel2" },
                },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<MetricGroupLevel0Fragment, unknown>;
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
          { kind: "Field", name: { kind: "Name", value: "alsoUnder" } },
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
          { kind: "Field", name: { kind: "Name", value: "alsoUnder" } },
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
          { kind: "Field", name: { kind: "Name", value: "note" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FacetFieldsFragment, unknown>;
export const FilterGroupFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FilterGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventFilterGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "combinator" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "rules" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "negated" } },
                { kind: "Field", name: { kind: "Name", value: "operator" } },
                { kind: "Field", name: { kind: "Name", value: "path" } },
                { kind: "Field", name: { kind: "Name", value: "values" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<FilterGroupFieldsFragment, unknown>;
export const ViewFieldsFragmentDoc = {
  kind: "Document",
  definitions: [
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "ViewFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "View" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "description" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "filter" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FilterGroupFields" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "groups" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "FilterGroupFields" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "groups" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "FragmentSpread",
                              name: {
                                kind: "Name",
                                value: "FilterGroupFields",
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
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FilterGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventFilterGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "combinator" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "rules" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "negated" } },
                { kind: "Field", name: { kind: "Name", value: "operator" } },
                { kind: "Field", name: { kind: "Name", value: "path" } },
                { kind: "Field", name: { kind: "Name", value: "values" } },
              ],
            },
          },
        ],
      },
    },
  ],
} as unknown as DocumentNode<ViewFieldsFragment, unknown>;
export const DatasetDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Dataset" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "dataset" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "DatasetFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "DatasetFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventsDataset" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "end" } },
          { kind: "Field", name: { kind: "Name", value: "start" } },
          { kind: "Field", name: { kind: "Name", value: "timezone" } },
        ],
      },
    },
  ],
} as unknown as DocumentNode<DatasetQuery, DatasetQueryVariables>;
export const EventGroupsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "EventGroups" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "filter" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "EventFilterGroupInput" },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "grouping" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "EventGroupingInput" },
          },
        },
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "sort" } },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "EventSortLevelInput" },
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
            name: { kind: "Name", value: "eventGroups" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "filter" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "filter" },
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
                name: { kind: "Name", value: "sort" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "sort" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "GroupOrderNode" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "children" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "GroupOrderNode" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "children" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "FragmentSpread",
                              name: { kind: "Name", value: "GroupOrderNode" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "children" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "FragmentSpread",
                                    name: {
                                      kind: "Name",
                                      value: "GroupOrderNode",
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "children" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "FragmentSpread",
                                          name: {
                                            kind: "Name",
                                            value: "GroupOrderNode",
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
      name: { kind: "Name", value: "GroupOrderNode" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventGroupNode" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [{ kind: "Field", name: { kind: "Name", value: "id" } }],
      },
    },
  ],
} as unknown as DocumentNode<EventGroupsQuery, EventGroupsQueryVariables>;
export const EventsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Events" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "filter" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "EventFilterGroupInput" },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "grouping" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "EventGroupingInput" },
          },
        },
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "sort" } },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "EventSortLevelInput" },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "select" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "EventSelectionInput" },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "events" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "filter" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "filter" },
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
                name: { kind: "Name", value: "sort" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "sort" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "select" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "select" },
                },
              },
            ],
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
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "EventGroupKeyFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventGroupKey" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
            name: { kind: "Name", value: "groups" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "EventGroupKeyFields" },
                },
              ],
            },
          },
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
} as unknown as DocumentNode<EventsQuery, EventsQueryVariables>;
export const EventPageDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "EventPage" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "filter" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "EventFilterGroupInput" },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "grouping" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "EventGroupingInput" },
          },
        },
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "sort" } },
          type: {
            kind: "ListType",
            type: {
              kind: "NonNullType",
              type: {
                kind: "NamedType",
                name: { kind: "Name", value: "EventSortLevelInput" },
              },
            },
          },
        },
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "select" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "EventSelectionInput" },
          },
        },
        {
          kind: "VariableDefinition",
          variable: { kind: "Variable", name: { kind: "Name", value: "page" } },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "EventPageInput" },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "eventPage" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "filter" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "filter" },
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
                name: { kind: "Name", value: "sort" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "sort" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "select" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "select" },
                },
              },
              {
                kind: "Argument",
                name: { kind: "Name", value: "page" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "page" },
                },
              },
            ],
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "total" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "page" },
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
                  name: { kind: "Name", value: "groups" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "PageGroupNode" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "children" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "FragmentSpread",
                              name: { kind: "Name", value: "PageGroupNode" },
                            },
                            {
                              kind: "Field",
                              name: { kind: "Name", value: "children" },
                              selectionSet: {
                                kind: "SelectionSet",
                                selections: [
                                  {
                                    kind: "FragmentSpread",
                                    name: {
                                      kind: "Name",
                                      value: "PageGroupNode",
                                    },
                                  },
                                  {
                                    kind: "Field",
                                    name: { kind: "Name", value: "children" },
                                    selectionSet: {
                                      kind: "SelectionSet",
                                      selections: [
                                        {
                                          kind: "FragmentSpread",
                                          name: {
                                            kind: "Name",
                                            value: "PageGroupNode",
                                          },
                                        },
                                        {
                                          kind: "Field",
                                          name: {
                                            kind: "Name",
                                            value: "children",
                                          },
                                          selectionSet: {
                                            kind: "SelectionSet",
                                            selections: [
                                              {
                                                kind: "FragmentSpread",
                                                name: {
                                                  kind: "Name",
                                                  value: "PageGroupNode",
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
                          ],
                        },
                      },
                    ],
                  },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "events" },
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
      name: { kind: "Name", value: "EventGroupKeyFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventGroupKey" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
          { kind: "Field", name: { kind: "Name", value: "path" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "PageInfoFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventPageInfo" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "count" } },
          { kind: "Field", name: { kind: "Name", value: "number" } },
          { kind: "Field", name: { kind: "Name", value: "size" } },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "PageGroupNode" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventGroupNode" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "count" } },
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
            name: { kind: "Name", value: "groups" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "EventGroupKeyFields" },
                },
              ],
            },
          },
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
} as unknown as DocumentNode<EventPageQuery, EventPageQueryVariables>;
export const MetricCatalogDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "MetricCatalog" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "metricCatalog" },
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
} as unknown as DocumentNode<MetricCatalogQuery, MetricCatalogQueryVariables>;
export const MetricsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Metrics" },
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
              name: { kind: "Name", value: "MetricsInput" },
            },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "metrics" },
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
                { kind: "Field", name: { kind: "Name", value: "timezone" } },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "total" },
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
                  name: { kind: "Name", value: "groups" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "MetricGroupLevel0" },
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
      name: { kind: "Name", value: "MetricGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "isPreview" } },
          { kind: "Field", name: { kind: "Name", value: "key" } },
          { kind: "Field", name: { kind: "Name", value: "label" } },
          { kind: "Field", name: { kind: "Name", value: "level" } },
          { kind: "Field", name: { kind: "Name", value: "rank" } },
          { kind: "Field", name: { kind: "Name", value: "path" } },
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
      name: { kind: "Name", value: "MetricGroupLevel5" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel4" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel5" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel3" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel4" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel2" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel3" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel1" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel2" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "MetricGroupLevel0" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "MetricGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "FragmentSpread",
            name: { kind: "Name", value: "MetricGroupFields" },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "children" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "MetricGroupLevel1" },
                },
              ],
            },
          },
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
export const TagRootsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "TagRoots" },
      variableDefinitions: [
        {
          kind: "VariableDefinition",
          variable: {
            kind: "Variable",
            name: { kind: "Name", value: "filter" },
          },
          type: {
            kind: "NamedType",
            name: { kind: "Name", value: "EventFilterGroupInput" },
          },
        },
      ],
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "tagRoots" },
            arguments: [
              {
                kind: "Argument",
                name: { kind: "Name", value: "filter" },
                value: {
                  kind: "Variable",
                  name: { kind: "Name", value: "filter" },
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
          { kind: "Field", name: { kind: "Name", value: "alsoUnder" } },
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
} as unknown as DocumentNode<TagRootsQuery, TagRootsQueryVariables>;
export const ViewsDocument = {
  kind: "Document",
  definitions: [
    {
      kind: "OperationDefinition",
      operation: "query",
      name: { kind: "Name", value: "Views" },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          {
            kind: "Field",
            name: { kind: "Name", value: "defaultView" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "ViewFields" },
                },
              ],
            },
          },
          {
            kind: "Field",
            name: { kind: "Name", value: "views" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "ViewFields" },
                },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "FilterGroupFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "EventFilterGroup" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "combinator" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "rules" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                { kind: "Field", name: { kind: "Name", value: "negated" } },
                { kind: "Field", name: { kind: "Name", value: "operator" } },
                { kind: "Field", name: { kind: "Name", value: "path" } },
                { kind: "Field", name: { kind: "Name", value: "values" } },
              ],
            },
          },
        ],
      },
    },
    {
      kind: "FragmentDefinition",
      name: { kind: "Name", value: "ViewFields" },
      typeCondition: {
        kind: "NamedType",
        name: { kind: "Name", value: "View" },
      },
      selectionSet: {
        kind: "SelectionSet",
        selections: [
          { kind: "Field", name: { kind: "Name", value: "description" } },
          { kind: "Field", name: { kind: "Name", value: "id" } },
          { kind: "Field", name: { kind: "Name", value: "name" } },
          {
            kind: "Field",
            name: { kind: "Name", value: "filter" },
            selectionSet: {
              kind: "SelectionSet",
              selections: [
                {
                  kind: "FragmentSpread",
                  name: { kind: "Name", value: "FilterGroupFields" },
                },
                {
                  kind: "Field",
                  name: { kind: "Name", value: "groups" },
                  selectionSet: {
                    kind: "SelectionSet",
                    selections: [
                      {
                        kind: "FragmentSpread",
                        name: { kind: "Name", value: "FilterGroupFields" },
                      },
                      {
                        kind: "Field",
                        name: { kind: "Name", value: "groups" },
                        selectionSet: {
                          kind: "SelectionSet",
                          selections: [
                            {
                              kind: "FragmentSpread",
                              name: {
                                kind: "Name",
                                value: "FilterGroupFields",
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
        ],
      },
    },
  ],
} as unknown as DocumentNode<ViewsQuery, ViewsQueryVariables>;
