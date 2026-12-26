import type { ComparisonRequest } from "./requests";

/** The year every group sort reads. */
const YEAR = [
  { field: "date", operator: "BETWEEN", values: ["2026-01-01", "2026-12-31"] },
];

/** Attribute, time, and mixed groupings. */
const GROUPINGS = [
  ["body"],
  ["month"],
  ["week"],
  ["day"],
  ["weekday"],
  ["hour"],
  ["end_hour"],
  ["year"],
  ["sign_aries", "body", "weekday_4", "month"],
  ["end_month_2026_03", "sign", "month_2026_03"],
  ["end_day", "year_2026"],
  ["hour_12", "harmonic"],
];

/** Every reserved sort key, then catalog metrics. */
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
  { sortKey: "ATTRIBUTE" },
  { attribute: "body", sortKey: "ATTRIBUTE" },
  { attribute: "sign", sortKey: "ATTRIBUTE" },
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
    { attribute: "body", sortKey: "ATTRIBUTE" },
    { metric: "shortest-duration", sortDirection: "DESC", sortKey: "METRIC" },
  ],
];

/** Time labels of many years, which order by their numbers in turn. */
const CENTURY_GROUPINGS = [
  ["month"],
  ["week"],
  ["day"],
  ["end_day"],
  ["end_month"],
  ["month_2026_03", "year_1999", "body", "weekday_4", "hour_12"],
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
      pagination: { size: 1000 },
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
  const twice = ["body", "month", "week"].flatMap((level) =>
    LEVELS.map((sorting) =>
      read(`groups ${level} by ${JSON.stringify(sorting)}`, {
        grouping: [[level]],
        sorting,
      }),
    ),
  );
  const byCount = { metric: "count", sortDirection: "DESC", sortKey: "METRIC" };
  const paged = ["body", "week"].flatMap((level) =>
    [
      { page: 2, size: 3 },
      { page: 999, size: 3 },
      { page: 1, size: 1 },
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
    pagination: { page: 3, size: 5 },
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
