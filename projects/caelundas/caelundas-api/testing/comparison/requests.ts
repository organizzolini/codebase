import { z } from "zod";

/** The variables of one calendarEvents or tags query, by a name. */
export type ComparisonRequest = readonly [
  name: string,
  variables: Record<string, unknown>,
];

/** Windows from a month to a century, and none. */
const WINDOWS: readonly (readonly [string, readonly unknown[]])[] = [
  ["month", [rule("date", "BETWEEN", ["2026-03-01", "2026-03-31"])]],
  ["year", [rule("date", "BETWEEN", ["2026-01-01", "2026-12-31"])]],
  ["decade", [rule("date", "BETWEEN", ["2020-01-01", "2029-12-31"])]],
  ["century", [rule("date", "BETWEEN", ["1950-01-01", "2049-12-31"])]],
  ["none", []],
];

const COLUMNS = ["name", "start", "end", "duration"];

const COUNTED_TAGS = ["planet", "sign", "aspect", "temporality"];

/** Every kind of grouping level. */
const GROUPINGS = [
  "day",
  "week",
  "month",
  "year",
  "weekday",
  "hour",
  "end_day",
  "end_week",
  "end_month",
  "end_year",
  "end_weekday",
  "end_hour",
  "end-weekday",
  "duration",
  "during_day",
  "during_week",
  "during_month",
  "during_year",
  "sign",
  "planet",
  "aspect",
  "planet_mars_retrograde",
  "temporality",
].map((entry) => [entry]);

/** A grouping level of several entries. */
const MIXED_GROUPINGS = [
  ["sign_zodiac_aries", "planet", "weekday_4", "month"],
  ["during_month_2026_03", "sign_zodiac"],
  ["during_day", "year_2026"],
  ["hour_12", "aspect_harmonic"],
];

/** One rule's values across facets: tags and time keys, one flat union. */
const FACETS = [
  "sign_zodiac_aries",
  "planet_moon",
  "weekday_5",
  "duration_weeks",
];

/** Filter rules of every kind, each also negated. */
const RULES: readonly (readonly [string, string, readonly string[]])[] = [
  ["", "IS_ANY_OF", ["sign_zodiac_aries"]],
  ["", "IS_ANY_OF", ["sign", "planet"]],
  ["", "IS_NONE_OF", ["planet"]],
  ["", "IS_ANY_OF", ["planet", "body"]],
  ["", "IS_ANY_OF", FACETS],
  ["", "IS_NONE_OF", FACETS],
  // The fixture turns off this tag's isFilterable and isGroupable.
  ["", "IS_ANY_OF", ["planetary_direction"]],
  ["planetary_direction", "IS_NONE_OF", ["planetary_direction"]],
  ["", "IS_ANY_OF", ["month_2026_03", "during_week_2026_04_05"]],
  ["", "IS_ANY_OF", ["end_month_2026_04"]],
  ["", "IS_ANY_OF", ["year_2026", "day_2026_03_20"]],
  ["", "IS_ANY_OF", ["end_hour_05", "hour_16"]],
  ["", "IS_ANY_OF", ["weekday_5", "end_weekday_2"]],
  ["", "IS_ANY_OF", ["duration_instant", "duration_weeks"]],
  ["duration", "IS_ANY_OF", ["hours"]],
  ["duration", "IS_NONE_OF", ["hours", "days"]],
  ["weekday", "IS_ANY_OF", ["4", "5"]],
  ["hour", "BETWEEN", ["4", "16"]],
  ["hour", "GT", ["5"]],
  ["hour", "NEQ", ["5"]],
  ["duration-minutes", "GTE", ["90"]],
  ["duration-minutes", "NOT_BETWEEN", ["1", "200"]],
  ["date", "NOT_BETWEEN", ["2026-03-10", "2026-03-20"]],
  ["text", "CONTAINS", ["MARS"]],
  ["text", "NOT_CONTAINS", ["watch"]],
  ["aspect_harmonic", "EQ", ["6"]],
  ["aspect_harmonic", "BETWEEN", ["2", "6"]],
  ["aspect_harmonic", "IS_ANY_OF", ["aspect_harmonic"]],
];

/** A sort as the recorded requests, and so their names, spell it. */
const recordedSortSchema = z.array(
  z.object({
    metric: z.string().optional(),
    sortDirection: z.enum(["ASC", "DESC"]).optional(),
    sortKey: z.enum(["METRIC", "TAG"]),
    tag: z.string().optional(),
  }),
);

/** The calendarEvents requests the comparison runs, over `metrics`. */
export function listCalendarEventsRequests(
  metrics: readonly string[],
): ComparisonRequest[] {
  const selection = selectAll(metrics);
  const pagination = { size: 1000 };
  const measured = metrics.map((metric) => ({ metric }));
  const windows = WINDOWS.flatMap(([name, filtering]): ComparisonRequest[] => [
    [
      `${name} events`,
      { filtering, pagination: { size: 40 }, selection: measured },
    ],
    [
      `${name} by during month`,
      { filtering, grouping: [["during_month"]], pagination, selection },
    ],
    [
      `${name} by sign`,
      { filtering, grouping: [["sign"]], pagination, selection },
    ],
    [
      `${name} by year`,
      { filtering, grouping: [["year"]], pagination, selection },
    ],
    [
      `${name} by during year`,
      { filtering, grouping: [["during_year"]], pagination, selection },
    ],
  ]);
  const year = WINDOWS[1]?.[1] ?? [];
  const groupings = [...GROUPINGS, ...MIXED_GROUPINGS].map(
    (level): ComparisonRequest => [
      `year by ${level.join("+")}`,
      { filtering: year, grouping: [level], pagination, selection },
    ],
  );
  const groupSorts = [
    { metric: "name", sortKey: "METRIC" },
    { metric: "name", sortDirection: "DESC", sortKey: "METRIC" },
    { metric: "count", sortKey: "METRIC" },
    { metric: "duration", sortDirection: "DESC", sortKey: "METRIC" },
    { metric: "start", sortDirection: "DESC", sortKey: "METRIC" },
    { metric: "end", sortKey: "METRIC" },
    { sortDirection: "DESC", sortKey: "TAG" },
    { sortKey: "TAG", tag: "planet" },
    { sortDirection: "DESC", sortKey: "TAG", tag: "sign" },
    ...metrics.flatMap((metric) => [
      { metric, sortKey: "METRIC" },
      { metric, sortDirection: "DESC", sortKey: "METRIC" },
    ]),
  ];
  const sortedGroups = ["sign", "during_month"].flatMap((level) =>
    groupSorts.map((sort): ComparisonRequest => [
      `year by ${level} sorted ${JSON.stringify(sort)}`,
      {
        filtering: year,
        grouping: [[level]],
        pagination: { size: 7 },
        selection: [{ metric: "events" }],
        sorting: [sort, { metric: "name", sortKey: "METRIC" }],
      },
    ]),
  );
  const eventSorts = [
    [{ metric: "name", sortKey: "METRIC" }],
    [{ metric: "name", sortDirection: "DESC", sortKey: "METRIC" }],
    [{ metric: "start", sortDirection: "DESC", sortKey: "METRIC" }],
    [{ metric: "end", sortKey: "METRIC" }],
    [{ metric: "duration", sortDirection: "DESC", sortKey: "METRIC" }],
    [{ metric: "count", sortKey: "METRIC" }],
    [{ sortKey: "TAG", tag: "planet" }],
    [{ sortDirection: "DESC", sortKey: "TAG", tag: "planet_moon" }],
    [
      { sortDirection: "DESC", sortKey: "TAG", tag: "sign" },
      { metric: "name", sortKey: "METRIC" },
    ],
    [{ sortKey: "TAG" }, { sortKey: "TAG", tag: "aspect" }],
  ].map((sorting): ComparisonRequest => [
    `events sorted ${JSON.stringify(sorting)}`,
    { filtering: year, pagination: { size: 60 }, sorting },
  ]);
  const filters = RULES.flatMap(([field, operator, values]) =>
    [false, true].map((negated): ComparisonRequest => [
      `filter ${negated ? "not " : ""}${field} ${operator} ${values.join(",")}`,
      {
        filtering: [rule(field, operator, values, negated)],
        pagination: { size: 15 },
        selection: [{ metric: "events" }, { metric: "covered-duration" }],
      },
    ]),
  );
  const pages: ComparisonRequest[] = [
    [
      "nested groups",
      {
        filtering: [
          rule("date", "BETWEEN", ["2026-01-01", "2026-12-31"]),
          {
            combinator: "OR",
            items: [
              {
                combinator: "AND",
                items: [
                  rule("", "IS_ANY_OF", ["sign"]),
                  rule("", "IS_ANY_OF", ["planet"]),
                ],
              },
              {
                combinator: "AND",
                items: [
                  rule("", "IS_NONE_OF", ["sign"]),
                  rule("text", "CONTAINS", ["moon"]),
                ],
                negated: true,
              },
            ],
          },
        ],
        grouping: [["during_week"]],
        pagination,
        selection,
      },
    ],
    [
      "facets combined",
      {
        filtering: [
          rule("", "IS_ANY_OF", ["sign_zodiac_aries", "planet"]),
          rule("", "IS_ANY_OF", ["month_2026_03", "year_1999"]),
          rule("", "IS_NONE_OF", ["body", "weekday_1"]),
        ],
        grouping: [["sign"]],
        pagination,
        selection,
      },
    ],
    [
      "negated groups of facets",
      {
        filtering: [
          {
            combinator: "OR",
            items: [
              {
                combinator: "AND",
                items: [
                  rule("", "IS_ANY_OF", FACETS),
                  rule("", "IS_NONE_OF", ["planetary_direction"]),
                ],
                negated: true,
              },
              rule("", "IS_ANY_OF", ["end_year_2030"]),
            ],
          },
        ],
        grouping: [["during_month"]],
        pagination,
        selection,
      },
    ],
    ["page two", { filtering: year, pagination: { page: 2, size: 7 } }],
    [
      "past the last page",
      { filtering: year, pagination: { page: 999, size: 7 } },
    ],
    [
      "group page two",
      {
        filtering: year,
        grouping: [["during_month"]],
        pagination: { page: 2, size: 3 },
        selection: [{ metric: "events" }],
      },
    ],
    [
      "group past the last",
      {
        filtering: year,
        grouping: [["sign"]],
        pagination: { page: 99, size: 3 },
      },
    ],
    [
      "dataset summary",
      {
        pagination: { size: 1 },
        selection: ["events", "first-start", "last-start"].map((metric) => ({
          metric,
        })),
      },
    ],
    [
      "no events",
      {
        filtering: [rule("date", "BETWEEN", ["1801-01-01", "1801-12-31"])],
        selection,
      },
    ],
    [
      "no events grouped",
      {
        filtering: [rule("date", "BETWEEN", ["1801-01-01", "1801-12-31"])],
        grouping: [["sign"]],
        selection,
      },
    ],
    [
      "during filter",
      {
        filtering: [rule("", "IS_ANY_OF", ["during_month_2026_04"])],
        grouping: [["during_day"]],
        pagination,
        selection,
      },
    ],
    [
      "daylight saving",
      {
        filtering: [rule("date", "BETWEEN", ["2026-03-07", "2026-03-09"])],
        grouping: [["during_day"]],
        pagination,
        selection,
      },
    ],
  ];

  return [
    ...listSpanRequests(year, pagination),
    ...listEdgeRequests(pagination),
    ...windows,
    ...groupings,
    ...sortedGroups,
    ...eventSorts,
    ...filters,
    ...pages,
  ];
}

/** The tags requests the comparison runs. */
export function listTagsRequests(): ComparisonRequest[] {
  return [
    ...WINDOWS.map(([name, filtering]): ComparisonRequest => [
      `tags ${name}`,
      { filtering },
    ]),
    ...RULES.map(([field, operator, values]): ComparisonRequest => [
      `tags ${field} ${operator} ${values.join(",")}`,
      { filtering: [rule(field, operator, values)] },
    ]),
  ];
}

/** A recorded request's variables in the inputs the API reads now. */
export function toVariables(
  variables: Record<string, unknown>,
): Record<string, unknown> {
  if (variables["sorting"] === undefined) {
    return variables;
  }

  const sorting = recordedSortSchema
    .parse(variables["sorting"])
    .map(({ metric, sortDirection, tag }) => ({
      field: metric ?? tag ?? "group",
      order: sortDirection === "DESC" ? "DESCENDING" : "ASCENDING",
    }));

  return { ...variables, sorting };
}

/** The local days of March 2026 from one through another, as day keys. */
function listDayKeys(prefix: string, first: number, last: number): string[] {
  return Array.from(
    { length: last - first + 1 },
    (_, at) => `${prefix}_2026_03_${String(first + at).padStart(2, "0")}`,
  );
}

/** Reads of only the events that start or end in a fortnight of March. */
function listEdgeRequests(
  pagination: Readonly<{ size: number }>,
): ComparisonRequest[] {
  const filtering = [
    rule("date", "BETWEEN", ["2026-03-08", "2026-03-21"]),
    rule("", "IS_ANY_OF", [
      ...listDayKeys("day", 8, 21),
      ...listDayKeys("end_day", 8, 22),
    ]),
  ];
  const selection = [{ metric: "events" }];

  return [
    ["starts or ends events", { filtering, pagination, selection }],
    [
      "starts or ends by sign",
      { filtering, grouping: [["sign"]], pagination, selection },
    ],
  ];
}

/** Span counts, per group: days, weeks and months, and the most a read asks. */
function listSpanRequests(
  year: readonly unknown[],
  pagination: Readonly<{ size: number }>,
): ComparisonRequest[] {
  const spans = [
    ["2026-03-01", "2026-03-31"],
    ["2026-03-08", "2026-03-14"],
    ["2026-03-08", "2026-03-08"],
    ["2026-06-01", "2026-06-02"],
  ].map(([first, last]) => ({ span: { first, last } }));
  // Every first of a month across sixteen months, each for four lengths.
  const most = Array.from({ length: 64 }, (_, at) => {
    const month = Math.floor(at / 4);
    const first = new Date(Date.UTC(2026, month, 1));
    const last = new Date(Date.UTC(2026, month, 1 + (at % 4) * 3));

    return {
      span: {
        first: first.toISOString().slice(0, 10),
        last: last.toISOString().slice(0, 10),
      },
    };
  });
  const measured = [{ metric: "events" }, ...spans];

  return [
    ...["sign", "during_month", "during_day", "planet", "weekday"].map(
      (level): ComparisonRequest => [
        `spans by ${level}`,
        {
          filtering: year,
          grouping: [[level]],
          pagination,
          selection: measured,
        },
      ],
    ),
    [
      "spans with columns and tags",
      {
        filtering: year,
        grouping: [["sign"]],
        pagination,
        selection: [...spans, { column: "name" }, { tag: "planet" }],
      },
    ],
    [
      "most spans over a century",
      {
        filtering: [rule("date", "BETWEEN", ["1950-01-01", "2049-12-31"])],
        grouping: [["sign"]],
        pagination,
        selection: most,
      },
    ],
    [
      "spans ungrouped",
      { filtering: year, pagination: { size: 5 }, selection: spans },
    ],
  ];
}

/** One filter rule as a query sends it. */
function rule(
  field: string,
  operator: string,
  values: readonly string[],
  negated = false,
): unknown {
  return {
    ...(field === "" ? {} : { field }),
    negated,
    operator,
    values,
  };
}

/** Every metric, column and counted tag as selection items. */
function selectAll(metrics: readonly string[]): unknown[] {
  return [
    ...metrics.map((metric) => ({ metric })),
    ...COLUMNS.map((column) => ({ column })),
    ...COUNTED_TAGS.map((tag) => ({ tag })),
  ];
}
