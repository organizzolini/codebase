import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BUILDER_WAIT } from "../../../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../../../testing/render-route";
import { getRouter } from "../../../../router";

// The route helper builds its own router, so the one it built is kept to read the link from.
vi.mock(import("../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

import {
  dateParameter,
  monthParameter,
  weekParameter,
  yearParameter,
} from "../../../../../testing/event-filters";

import type { LevelsGrouping } from "../../../calendar-frame/events-api.types";
vi.setConfig({ testTimeout: 30_000 });

const encode = (grouping: LevelsGrouping): string =>
  encodeURIComponent(JSON.stringify(grouping));
const BODY = `&grouping=${encode({ levels: ["body"] })}`;

async function findLocked(label: string): Promise<HTMLElement> {
  const strip = await screen.findByTestId("group-strip", {}, BUILDER_WAIT);

  return within(strip).findByRole("button", { name: label }, BUILDER_WAIT);
}

/**
 * The names of the Group strip's facets, once drawn.
 */
async function readFacets(count: number): Promise<string[]> {
  const strip = await screen.findByTestId("group-strip", {}, BUILDER_WAIT);
  let names: string[] = [];

  await waitFor(() => {
    names = within(strip)
      .getAllByTestId(/^query-facet(?:-locked)?$/u)
      .map((facet) => facet.querySelector("button")?.textContent ?? "");

    expect(names).toHaveLength(count);
  }, BUILDER_WAIT);

  return names;
}

describe("the Group strip's locked facets", () => {
  afterEach(() => {
    cleanup();
  });

  it.each([
    { facets: ["Month", "Week", "Day", "Body"], link: "layout=calendar-month" },
    { facets: ["Week", "Day", "Body"], link: "layout=calendar-week" },
    { facets: ["Day", "Body"], link: "layout=calendar-day" },
    {
      facets: ["Body", "Year", "Month"],
      link: `layout=timeline&${yearParameter("2026-03-04")}`,
    },
    {
      facets: ["Body", "Month", "Day"],
      link: `layout=timeline&${monthParameter("2026-03-04")}`,
    },
    { facets: ["Body", "Month", "Day"], link: "layout=timeline" },
    {
      facets: ["Body", "Week", "Day"],
      link: `layout=timeline&${weekParameter("2026-03-04")}`,
    },
    {
      facets: ["Body", "Day"],
      link: `layout=timeline&${dateParameter("2026-03-04")}`,
    },
    { facets: ["Body"], link: "layout=table" },
    { facets: ["Body"], link: "layout=charts" },
    { facets: ["Body"], link: "layout=totals" },
  ])("shows $facets in the $link layout", async ({ facets, link }) => {
    // A link naming no days takes one day's.
    const days = link.includes("filtering=")
      ? ""
      : `&${monthParameter("2026-03-04")}`;

    await renderCalendarRoute(`/?${link}${days}${BODY}`);

    await expect(readFacets(facets.length)).resolves.toStrictEqual(facets);
  });

  it.each([
    [
      "hover",
      (button: HTMLElement) => {
        fireEvent.pointerEnter(button);
        fireEvent.mouseEnter(button);
        fireEvent.mouseMove(button);
      },
    ],
    ["focus", (button: HTMLElement) => fireEvent.focus(button)],
    [
      "tap",
      (button: HTMLElement) => {
        fireEvent.pointerDown(button, { pointerType: "touch" });
        fireEvent.focus(button);
        fireEvent.click(button);
      },
    ],
  ])("explains itself on %s, and opens nothing", async (_name, act) => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}${BODY}`,
    );

    act(await findLocked("Month"));

    const tooltip = await screen.findByRole("tooltip", { hidden: true });

    expect(tooltip.textContent).toBe("Set by the Month layout");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("menu")).toBeNull();
    expect(screen.queryByRole("button", { name: "Month options" })).toBeNull();
  });

  it("looks like any facet, without the pointer", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}${BODY}`,
    );

    const button = await findLocked("Month");

    expect(button.className).toContain("cursor-default");
    expect(button.className).not.toMatch(/(?:^|\s)opacity-/u);
    expect(button.hasAttribute("disabled")).toBe(false);
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.hasAttribute("title")).toBe(false);
  });

  it("counts the locked facets when folded", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}${BODY}&folded=${encodeURIComponent(JSON.stringify(["group"]))}`,
    );

    const strip = await screen.findByTestId("group-strip", {}, BUILDER_WAIT);

    await expect(
      within(strip).findByRole("button", { name: /4 facets/u }, BUILDER_WAIT),
    ).resolves.toBeDefined();
  });

  it("allows three groups beside the locked ones", async () => {
    const three = encode({ levels: ["body", "simple-aspect", "sign"] });

    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}&grouping=${three}`,
    );

    await expect(readFacets(6)).resolves.toStrictEqual([
      "Month",
      "Week",
      "Day",
      "Body",
      "Simple Aspect",
      "Sign",
    ]);
  });

  it("writes nothing to the link", async () => {
    await renderCalendarRoute(
      `/?layout=calendar-month&${dateParameter("2026-03-04")}${BODY}`,
    );

    const week = await findLocked("Week");

    fireEvent.pointerDown(week, { pointerType: "touch" });
    fireEvent.click(week);
    await screen.findByRole("tooltip", { hidden: true });

    const router = vi.mocked(getRouter).mock.results.at(-1)?.value;

    expect(router.state.location.search.grouping).toStrictEqual({
      levels: ["body"],
    });
  });
});
