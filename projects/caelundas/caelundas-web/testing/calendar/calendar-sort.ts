import type {
  EventsQuery,
  EventsQueryVariables,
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
  const readers: Record<string, (row: Row) => number | string> = {
    duration: (row) => row.durationMinutes ?? 0,
    end: (row) => row.end,
    name: (row) => row.name ?? "",
    start: (row) => row.start,
  };
  const levels: { read: (row: Row) => number | string; sign: number }[] = [];

  for (const level of [sort ?? []].flat()) {
    const read = readers[level.key];

    if (read !== undefined) {
      levels.push({ read, sign: level.direction === "desc" ? -1 : 1 });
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
