import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DEFAULT_ANCHOR } from "../../../../layouts-skeleton.constants";

import { SkeletonColumns } from "./skeleton-columns";

const DAYS = {
  anchor: new Date("2026-12-30T12:00:00.000Z"),
  scale: "month",
  today: "2026-12-30",
} as const;

function readDates(): (null | string)[] {
  return screen
    .getAllByTestId("skeleton-date")
    .map(({ textContent }) => textContent);
}

describe(SkeletonColumns, () => {
  it("applies its class name", () => {
    render(
      <SkeletonColumns
        className="skeleton-columns"
        days={DAYS}
        layout="calendar-day"
      />,
    );

    expect(screen.getByTestId("skeleton-columns").className).toBe(
      "skeleton-columns",
    );
  });

  it("heads a week's columns with its days, under its number", () => {
    render(
      <SkeletonColumns
        days={DAYS}
        layout="calendar-week"
      />,
    );

    expect(screen.getAllByTestId("skeleton-column")).toHaveLength(7);
    expect(readDates()).toStrictEqual([
      "Sun 27",
      "Mon 28",
      "Tue 29",
      "Wed 30",
      "Thu 31",
      "Fri 1",
      "Sat 2",
    ]);
    expect(screen.getByText("W53")).toBeDefined();
    expect(screen.getByText("Dec 27-Jan 2")).toBeDefined();
  });

  it("colors today's heading alone, as the loaded grid does", () => {
    render(
      <SkeletonColumns
        days={DAYS}
        layout="calendar-week"
      />,
    );

    const colored = screen
      .getAllByTestId("skeleton-date")
      .filter((date) => date.classList.contains("text-primary"));

    expect(colored.map((date) => date.textContent)).toStrictEqual(["Wed 30"]);
  });

  it("heads a day's one column with the day, under its week's number", () => {
    render(
      <SkeletonColumns
        days={DAYS}
        layout="calendar-day"
      />,
    );

    expect(screen.getAllByTestId("skeleton-column")).toHaveLength(1);
    expect(readDates()).toStrictEqual(["Wed 30"]);
    expect(screen.getByText("Dec 30")).toBeDefined();
    expect(
      screen
        .getByText("W53")
        .compareDocumentPosition(screen.getByText("Wed 30")),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("labels its hours whether or not its days are known", () => {
    render(
      <SkeletonColumns
        days={{ anchor: DEFAULT_ANCHOR, scale: "month", today: undefined }}
        layout="calendar-week"
      />,
    );

    expect(readDates()).toStrictEqual(["", "", "", "", "", "", ""]);
    expect(screen.getByText("7 AM")).toBeDefined();
    expect(screen.getByText("12 PM")).toBeDefined();
  });

  it("places events down each column, varying from day to day", () => {
    render(
      <SkeletonColumns
        days={DAYS}
        layout="calendar-week"
      />,
    );

    const events = screen
      .getAllByTestId("skeleton-column")
      .map((column) => column.querySelectorAll("[data-slot=skeleton]").length);

    expect(events).toStrictEqual([2, 3, 2, 1, 2, 3, 2]);
  });
});
