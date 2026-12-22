import type { ComparisonRequest } from "./requests";

/** The year every group sort reads. */
const YEAR = [
  { field: "date", operator: "BETWEEN", values: ["2026-01-01", "2026-12-31"] },
];

/** A tag, each time grouping, During ones, and levels mixing tags and times. */
const GROUPINGS = [
  ["planet"],
  ["month"],
  ["week"],
  ["day"],
  ["weekday"],
  ["hour"],
  ["end_hour"],
  ["duration"],
  ["year"],
  ["during_year"],
  ["during_week"],
  ["during_day"],
  ["sign_zodiac_aries", "planet", "weekday_4", "month"],
  ["during_month_2026_03", "sign_zodiac", "month_2026_03"],
  ["during_day", "year_2026"],
  ["hour_12", "aspect_harmonic", "duration_weeks"],
];

/** Every key a group sorts by: the reserved ones, then some catalog metrics. */
const SORTS = [
  ...[
    "name",
    "count",
    "duration",
    "start",
    "end",
    "average-duration",
    "shortest-duration",
    "covered-percent",
    "covered-duration",
  ].map((metric) => ({ metric, sortKey: "METRIC" })),
  { sortKey: "TAG" },
  { sortKey: "TAG", tag: "planet" },
  { sortKey: "TAG", tag: "sign" },
];

/** Both directions. */
const DIRECTIONS = ["ASC", "DESC"];

/** Two levels, the first of which ties often. */
const LEVELS = [
  [
    { metric: "count", sortDirection: "DESC", sortKey: "METRIC" },
    { metric: "name", sortKey: "METRIC" },
  ],
  [
    { sortKey: "TAG", tag: "planet" },
    { metric: "shortest-duration", sortDirection: "DESC", sortKey: "METRIC" },
  ],
];

/** Time labels of many years, which order by their numbers in turn. */
const CENTURY_GROUPINGS = [
  ["month"],
  ["week"],
  ["day"],
  ["end_day"],
  ["during_month"],
  ["month_2026_03", "year_1999", "planet", "weekday_4", "hour_12"],
];

/** The group sorts and pages the comparison runs. */
export function listGroupRequests(): ComparisonRequest[] {
  const read = (
    name: string,
    variables: Record<string, unknown>,
  ): ComparisonRequest => [
    name,
    {
      filtering: YEAR,
      pagination: { limit: 1000 },
      selection: [{ metric: "events" }],
      ...variables,
    },
  ];
  const sorted = GROUPINGS.flatMap((level) =>
    SORTS.flatMap((sort) =>
      DIRECTIONS.map((sortDirection) =>
        read(
          `groups ${level.join("+")} by ${JSON.stringify(sort)} ${sortDirection}`,
          {
            // One year is one group: the year groupings read every event.
            ...(level.join("").endsWith("year") && { filtering: [] }),
            grouping: [level],
            sorting: [{ ...sort, sortDirection }],
          },
        ),
      ),
    ),
  );
  const twice = ["planet", "month", "during_week"].flatMap((level) =>
    LEVELS.map((sorting) =>
      read(`groups ${level} by ${JSON.stringify(sorting)}`, {
        grouping: [[level]],
        sorting,
      }),
    ),
  );
  const byCount = { metric: "count", sortDirection: "DESC", sortKey: "METRIC" };
  const paged = ["planet", "during_week"].flatMap((level) =>
    [
      { limit: 3, page: 2 },
      { limit: 3, page: 999 },
      { limit: 1, page: 1 },
    ].map((pagination) =>
      read(`groups ${level} paged ${JSON.stringify(pagination)}`, {
        grouping: [[level]],
        pagination,
        selection: [
          { days: true },
          { span: { first: "2026-03-08", last: "2026-03-14" } },
        ],
        sorting: [byCount],
      }),
    ),
  );
  const none = read("groups none by count", {
    filtering: [
      {
        field: "date",
        operator: "BETWEEN",
        values: ["1801-01-01", "1801-12-31"],
      },
    ],
    grouping: [["month"]],
    pagination: { limit: 5, page: 3 },
    sorting: [byCount],
  });

  const centuries = CENTURY_GROUPINGS.flatMap((level) =>
    DIRECTIONS.map((sortDirection) =>
      read(`groups ${level.join("+")} of every year by name ${sortDirection}`, {
        filtering: [],
        grouping: [level],
        sorting: [{ metric: "name", sortDirection, sortKey: "METRIC" }],
      }),
    ),
  );

  return [...sorted, ...centuries, ...twice, ...paged, none];
}
