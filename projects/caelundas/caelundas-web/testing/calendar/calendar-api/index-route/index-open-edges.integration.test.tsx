import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderCalendarRoute } from "../../../render-route";

import type { FixtureEvent } from "../../calendar-fixture";

const ALL_EVENTS = `&filter=${encodeURIComponent(
  JSON.stringify({ combinator: "and", id: "root", rules: [], type: "group" }),
)}`;

// The calendar draws a group closed until the link opens it.
const OPEN_MERCURY = `&group=${encodeURIComponent(
  JSON.stringify([{ field: "tag:body" }]),
)}&open=${encodeURIComponent("/0:body_planet_mercury")}`;

const OPEN: FixtureEvent = {
  end: "2026-03-05T17:00:00.000Z",
  id: "event-neptune-ingress",
  name: "Neptune Ingress",
  note: "Neptune stays in a sign",
  start: "2026-03-03T17:00:00.000Z",
  tagIds: ["body_planet_mercury"],
  timezone: "America/New_York",
};

/** All a reader sees or hears of the page: its text, labels and titles. */
function readPage(): string {
  const spoken = [
    ...document.querySelectorAll<HTMLElement>("[aria-label], [title]"),
  ].map((element) => `${element.ariaLabel ?? ""} ${element.title}`);

  return [document.body.textContent, ...spoken].join("\n");
}

vi.setConfig({ testTimeout: 30_000 });

describe("open edges in every layout", () => {
  it.each(
    [
      { api: {}, layout: "calendar-day", link: OPEN_MERCURY },
      { api: {}, layout: "calendar-week", link: OPEN_MERCURY },
      { api: {}, layout: "calendar-month", link: OPEN_MERCURY },
      { api: { tags: [] }, layout: "table", link: "" },
      { api: { tags: [] }, layout: "timeline", link: "" },
    ].flatMap((view) =>
      [
        { isEndOpen: true, isStartOpen: false },
        { isEndOpen: false, isStartOpen: true },
        { isEndOpen: true, isStartOpen: true },
      ].map((edges) => ({ ...view, edges })),
    ),
  )(
    "shows $edges in the $layout layout and never the date it is drawn to",
    async ({ api, edges, layout, link }) => {
      await renderCalendarRoute(
        `/?layout=${layout}&layout.date=2026-03-04${ALL_EVENTS}${link}`,
        { api: { ...api, events: [{ ...OPEN, ...edges }] } },
      );
      await waitFor(() => {
        expect(readPage()).toContain("Neptune");
      });

      expect(readPage()).not.toMatch(
        /\b(?:1000|1001|1900|2100|9998|9999)\b|Dec 3[01]|Jan 1\b/u,
      );
      expect(screen.queryByText(/Invalid Date/u)).toBeNull();
    },
  );

  it.each(["table", "timeline"])(
    "writes an open edge as endless in the %s layout",
    async (layout) => {
      await renderCalendarRoute(
        `/?layout=${layout}&layout.date=2026-03-04${ALL_EVENTS}`,
        { api: { events: [{ ...OPEN, isEndOpen: true }], tags: [] } },
      );

      await waitFor(() => {
        expect(readPage()).toContain("∞");
      });
    },
  );
});
