import type {
  EventsQuery,
  EventsQueryVariables,
  SortKey,
} from "../../src/graphql/generated/operations";

/**
 * One event as the API answers it.
 */
type Row = EventsQuery["events"][number];

/**
 * The events as the API orders them under a sort's event-level keys.
 */
export function orderFixtureEvents(
  rows: readonly Row[],
  sort: EventsQueryVariables["sort"],
): Row[] {
  const readers: Partial<Record<SortKey, (row: Row) => number | string>> = {
    DURATION: (row) => row.durationMinutes ?? 0,
    END: (row) => row.end,
    NAME: (row) => row.name ?? "",
    START: (row) => row.start,
  };
  const levels: { read: (row: Row) => number | string; sign: number }[] = [];

  for (const level of [sort ?? []].flat()) {
    const read =
      level.sortKey === undefined || level.sortKey === null
        ? undefined
        : readers[level.sortKey];

    if (read !== undefined) {
      levels.push({ read, sign: level.sortDirection === "DESC" ? -1 : 1 });
    }
  }

  return rows.toSorted((left, right) => {
    for (const { read, sign } of levels) {
      const [first, second] = [read(left), read(right)];

      if (first !== second) {
        return sign * (first < second ? -1 : 1);
      }
    }

    return 0;
  });
}
