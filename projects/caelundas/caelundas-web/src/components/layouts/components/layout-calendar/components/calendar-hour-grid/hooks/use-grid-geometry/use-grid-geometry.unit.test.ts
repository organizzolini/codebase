import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createHourColumn,
  createHourDay,
  groupNode,
} from "../../../../../../../../../testing/calendar/calendar-builders";

import { useGridGeometry } from "./use-grid-geometry";

import type { GridGeometry, HourDay } from "../../calendar-hour-grid.types";

const DAY = "2026-03-04";
const ARIES = groupNode({ id: "Aries", label: "Aries" });
const SUN = groupNode({
  id: "/0:Aries/1:Sun",
  label: "Sun",
  level: 1,
});
const MOON = groupNode({
  id: "/0:Aries/1:Moon",
  label: "Moon",
  level: 1,
});
const TAURUS = groupNode({ id: "Taurus", label: "Taurus" });
const MARS = groupNode({
  id: "/0:Taurus/1:Mars",
  label: "Mars",
  level: 1,
});
// Aries holds the Sun and a crowded Moon, and Taurus holds Mars.
const DIVIDED = createHourDay(DAY, {
  columns: [
    createHourColumn(DAY, { groups: [ARIES, SUN], isLast: false }),
    createHourColumn(DAY, { groups: [ARIES, MOON], isLast: false, lanes: 5 }),
    createHourColumn(DAY, { groups: [TAURUS, MARS] }),
  ],
});

function measure(
  days: readonly HourDay[],
  dayWidth: number,
  levels = 0,
): GridGeometry {
  return renderHook(() => useGridGeometry({ days, dayWidth, levels })).result
    .current.geometry;
}

describe(useGridGeometry, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGridGeometry({ days: [], dayWidth: 100, levels: 0 }),
    );

    expect(result.current).toStrictEqual({
      geometry: { columns: [], days: [], headings: [], weeks: [], width: 0 },
    });
  });

  it("gives a whole day its share of the page, and more where its events side by side need it", () => {
    const days = [
      createHourDay("2026-03-04", {
        columns: [createHourColumn("2026-03-04", { lanes: 9 })],
      }),
      createHourDay("2026-03-05"),
    ];

    // Nine events of 56 pixels; the quiet day is narrower than a headed column may be.
    expect(measure(days, 90).days).toStrictEqual([
      { id: "2026-03-04", start: 0, width: 504 },
      { id: "2026-03-05", start: 504, width: 90 },
    ]);
  });

  it("widens a column by its events side by side, and its day past its share", () => {
    const { columns, days, width } = measure([DIVIDED], 200, 2);

    expect(
      columns.map(({ start, width: across }) => [start, across]),
    ).toStrictEqual([
      [0, 120],
      [120, 280],
      [400, 120],
    ]);
    expect(days).toStrictEqual([{ id: DAY, start: 0, width: 520 }]);
    expect(width).toBe(520);
  });

  it("stretches a day's columns alike to fill its share", () => {
    expect(
      measure([DIVIDED], 1040, 2).columns.map(({ width }) => width),
    ).toStrictEqual([240, 560, 240]);
  });

  it("heads neighboring columns of one group once at each facet", () => {
    const { headings } = measure([DIVIDED], 200, 2);

    expect(
      headings.map((row) =>
        row.map(({ group, isLast, start, width }) => [
          group?.label,
          start,
          width,
          isLast,
        ]),
      ),
    ).toStrictEqual([
      [
        ["Aries", 0, 400, false],
        ["Taurus", 400, 120, true],
      ],
      [
        ["Sun", 0, 120, false],
        ["Moon", 120, 280, false],
        ["Mars", 400, 120, true],
      ],
    ]);
  });

  it("heads a day of no groups with an empty cell in every row", () => {
    const { headings } = measure([createHourDay(DAY)], 200, 2);

    expect(
      headings.map((row) => row.map(({ group, width }) => [group, width])),
    ).toStrictEqual([[[undefined, 200]], [[undefined, 200]]]);
  });

  it("joins each seven days as a week", () => {
    const days = Array.from({ length: 14 }, (_, index) =>
      createHourDay(`2026-03-${String(index + 1).padStart(2, "0")}`),
    );

    expect(measure(days, 100).weeks).toStrictEqual([
      { id: "2026-03-01", start: 0, width: 700 },
      { id: "2026-03-08", start: 700, width: 700 },
    ]);
  });
});
