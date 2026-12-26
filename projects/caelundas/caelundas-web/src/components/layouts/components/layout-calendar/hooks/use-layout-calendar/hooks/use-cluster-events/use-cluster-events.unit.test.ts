import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CLUSTER_ID_PREFIX } from "../../../../../layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.constants";

import { useClusterEvents } from "./use-cluster-events";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  ClusteredEvents,
  ClusterOptions,
} from "../use-layout-calendar-clusters/calendar-clusters.types";

const ZONE = "UTC";
// Events group by the first name of their attribute's path.
// A limit of one, so any two events side by side are a crowd.
const OPTIONS = {
  firstDay: "2026-03-02",
  groupOf: (candidate: CalendarEventRecord) => {
    const root = candidate.attributes[0]?.path.split("_")[0] ?? "none";

    return { id: root, key: root, label: root };
  },
  lastDay: "2026-03-08",
  limit: 1,
  timeZone: ZONE,
};
const ASPECT = "simple-aspect_square";
const SIGN = "event-subtype_sign-transit";

function at(
  id: string,
  time: string,
  path: string = ASPECT,
): CalendarEventRecord {
  return event(id, `2026-03-03T${time}:00Z`, `2026-03-03T${time}:00Z`, path);
}

function clusterEvents(
  events: readonly CalendarEventRecord[],
  options: ClusterOptions,
): ClusteredEvents {
  return renderHook(() => useClusterEvents()).result.current.clusterEvents(
    events,
    options,
  );
}

function event(
  id: string,
  start: string,
  end: string,
  path: string = ASPECT,
): CalendarEventRecord {
  const from = new Date(start);
  const to = new Date(end);

  return {
    attributes: [
      {
        depth: 4,
        id: `attribute-${id}`,
        name: "Square",
        names: ["Square"],
        path,
      },
    ],
    color: "#f43f5e",
    durationMinutes: Math.round((to.getTime() - from.getTime()) / 60_000),
    end: to,
    id,
    name: id,
    note: id,
    start: from,
    timezone: ZONE,
  };
}

describe(useClusterEvents, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useClusterEvents());

    expect(result.current).toStrictEqual({
      clusterEvents: expect.any(Function),
    });
  });

  it("leaves every event as it is when merging is off", () => {
    const events = [at("a", "10:00"), at("b", "10:10")];
    const clustered = clusterEvents(events, { ...OPTIONS, limit: undefined });

    expect(clustered.events).toStrictEqual(events);
    expect(clustered.members.size).toBe(0);
    expect(clustered.groups.size).toBe(0);
  });

  it("merges events of one group that run side by side in a day", () => {
    const clustered = clusterEvents(
      [at("a", "10:00"), at("b", "10:10"), at("c", "10:25")],
      OPTIONS,
    );

    expect(clustered.events).toHaveLength(1);
    expect(clustered.events[0]).toMatchObject({
      color: "#f43f5e",
      id: `${CLUSTER_ID_PREFIX}a`,
      name: "3 simple-aspect",
    });
    expect(
      clustered.members
        .get(`${CLUSTER_ID_PREFIX}a`)
        ?.map((member) => member.id),
    ).toStrictEqual(["a", "b", "c"]);
    expect(clustered.groups.get(`${CLUSTER_ID_PREFIX}a`)).toStrictEqual({
      id: "simple-aspect",
      key: "simple-aspect",
      label: "simple-aspect",
    });
  });

  it("colors a cluster by its group's color when given, and merges events with no group key", () => {
    const colored = clusterEvents([at("a", "10:00"), at("b", "10:10")], {
      ...OPTIONS,
      colors: new Map([["simple-aspect", "#112233"]]),
    });
    const keyless = clusterEvents([at("a", "10:00"), at("b", "10:10")], {
      ...OPTIONS,
      colors: new Map(),
      groupOf: () => ({ id: "none", key: null, label: "Other" }),
    });

    expect(colored.events[0]?.color).toBe("#112233");
    expect(keyless.events).toHaveLength(1);
  });

  it("draws a cluster as one block from the earliest start to the latest end", () => {
    const [standIn] = clusterEvents(
      [
        event("a", "2026-03-03T10:00:00Z", "2026-03-03T22:00:00Z"),
        event("b", "2026-03-03T10:05:00Z", "2026-03-03T18:00:00Z"),
      ],
      OPTIONS,
    ).events;

    expect(standIn?.durationMinutes).toBe(720);
    expect(standIn?.start).toStrictEqual(new Date("2026-03-03T10:00:00Z"));
    expect(standIn?.end).toStrictEqual(new Date("2026-03-03T22:00:00Z"));
  });

  it("draws a cluster of instants at least half an hour long", () => {
    const [standIn] = clusterEvents(
      [at("a", "10:00"), at("b", "10:05")],
      OPTIONS,
    ).events;

    expect(standIn?.durationMinutes).toBe(30);
  });

  it("keeps events apart that are never side by side", () => {
    const clustered = clusterEvents(
      [at("a", "08:00"), at("b", "14:00")],
      OPTIONS,
    );

    expect(clustered.events.map((merged) => merged.id)).toStrictEqual([
      "a",
      "b",
    ]);
    expect(clustered.members.size).toBe(0);
  });

  it("counts events that only touch as apart", () => {
    const events = [
      event("a", "2026-03-03T10:00:00Z", "2026-03-03T11:00:00Z"),
      event("b", "2026-03-03T11:00:00Z", "2026-03-03T12:00:00Z"),
    ];

    expect(clusterEvents(events, OPTIONS).events).toStrictEqual(events);
  });

  it("makes two crowded times that touch, with no event across, two stretches", () => {
    const clustered = clusterEvents(
      [
        event("a", "2026-03-03T10:00:00Z", "2026-03-03T11:00:00Z"),
        event("b", "2026-03-03T10:00:00Z", "2026-03-03T11:00:00Z"),
        event("c", "2026-03-03T11:00:00Z", "2026-03-03T12:00:00Z"),
        event("d", "2026-03-03T11:00:00Z", "2026-03-03T12:00:00Z"),
      ],
      OPTIONS,
    );

    expect(clustered.events.map((merged) => merged.id)).toStrictEqual([
      `${CLUSTER_ID_PREFIX}a`,
      `${CLUSTER_ID_PREFIX}c`,
    ]);
  });

  it("never merges events of different groups", () => {
    const clustered = clusterEvents(
      [at("a", "10:00"), at("b", "10:05", SIGN)],
      OPTIONS,
    );

    expect(clustered.events).toHaveLength(2);
  });

  it("merges the events of any group, not only some kinds", () => {
    const clustered = clusterEvents(
      [
        at("a", "10:00", "twilight_civil-dawn"),
        at("b", "10:05", "twilight_civil-dawn"),
      ],
      OPTIONS,
    );

    expect(clustered.events).toHaveLength(1);
  });

  it("never merges events across days", () => {
    const clustered = clusterEvents(
      [
        event("a", "2026-03-03T23:50:00Z", "2026-03-03T23:50:00Z"),
        event("b", "2026-03-04T00:10:00Z", "2026-03-04T00:10:00Z"),
      ],
      OPTIONS,
    );

    expect(clustered.events).toHaveLength(2);
  });

  it("leaves events that run past a day alone", () => {
    const events = [
      event("a", "2026-03-02T06:00:00Z", "2026-03-04T06:00:00Z"),
      event("b", "2026-03-03T12:00:00Z", "2026-03-06T00:00:00Z"),
    ];

    expect(clusterEvents(events, OPTIONS).events).toStrictEqual(events);
  });

  it("leaves an event with a date that is no time as it is, rather than throwing", () => {
    const broken = {
      ...at("a", "10:00"),
      end: new Date(Number.NaN),
      start: new Date(Number.NaN),
    };

    expect(clusterEvents([broken], OPTIONS).events).toStrictEqual([broken]);
  });

  it("leaves events outside the days shown alone", () => {
    const outside = [
      event("a", "2026-03-20T10:00:00Z", "2026-03-20T10:00:00Z"),
      event("b", "2026-03-20T10:05:00Z", "2026-03-20T10:05:00Z"),
    ];

    expect(clusterEvents(outside, OPTIONS).events).toStrictEqual(outside);
  });

  it("reads days in the data's zone", () => {
    // 23:30 on 3 March in New York is 04:30 on 4 March UTC.
    const clustered = clusterEvents(
      [
        event("a", "2026-03-04T04:30:00Z", "2026-03-04T04:30:00Z"),
        event("b", "2026-03-04T04:40:00Z", "2026-03-04T04:40:00Z"),
      ],
      { ...OPTIONS, timeZone: "America/New_York" },
    );

    expect(clustered.events).toHaveLength(1);
  });

  it("leaves events alone until more than the limit stand side by side", () => {
    const events = [at("a", "10:00"), at("b", "10:05"), at("c", "10:10")];

    expect(clusterEvents(events, { ...OPTIONS, limit: 3 }).events).toHaveLength(
      3,
    );
    expect(clusterEvents(events, { ...OPTIONS, limit: 2 }).events).toHaveLength(
      1,
    );
  });

  it("returns the events in order of start", () => {
    const starts = clusterEvents(
      [
        event("b", "2026-03-05T10:00:00Z", "2026-03-05T10:00:00Z", SIGN),
        at("a", "10:00"),
      ],
      OPTIONS,
    ).events.map((merged) => merged.id);

    expect(starts).toStrictEqual(["a", "b"]);
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useClusterEvents());
    const first = result.current;

    rerender();

    for (const key of Object.keys(first) as (keyof typeof first)[]) {
      expect(result.current[key]).toBe(first[key]);
    }
  });
});
