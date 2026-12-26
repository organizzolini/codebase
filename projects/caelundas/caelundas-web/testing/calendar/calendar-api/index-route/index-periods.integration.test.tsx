import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { dateRule, filterLink, periodRule } from "../../../event-filters";
import { readLinkSearch, renderCalendarRoute } from "../../../render-route";
import { BUILDER_WAIT, findToolbar } from "../../calendar-page";

// The first load of a cold CI runner can take several times a developer's.
vi.setConfig({ testTimeout: 45_000 });

describe("a link naming a current period", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("shows January when this month is opened in January, keeping the word", async () => {
    vi.setSystemTime(new Date("2027-01-15T12:00:00Z"));

    await renderCalendarRoute(filterLink([periodRule("this-month")]));

    await expect(
      screen.findByRole("grid", { name: "January 2027" }, BUILDER_WAIT),
    ).resolves.toBeDefined();
    expect(readLinkSearch()["filtering"]).toStrictEqual({
      rules: [periodRule("this-month")],
    });
  });

  it("takes the reader's day, though the data's zone is still in the month before", async () => {
    vi.stubEnv("TZ", "Pacific/Auckland");
    vi.setSystemTime(new Date("2026-03-31T20:00:00Z"));

    await renderCalendarRoute(filterLink([periodRule("this-month")]));

    await expect(
      screen.findByRole("grid", { name: "April 2026" }, BUILDER_WAIT),
    ).resolves.toBeDefined();
  });

  it("writes fixed dates once an arrow moves off the word", async () => {
    vi.setSystemTime(new Date("2026-03-15T12:00:00Z"));

    await renderCalendarRoute(filterLink([periodRule("this-month")]));
    await screen.findByRole("grid", { name: "March 2026" }, BUILDER_WAIT);

    const toolbar = await findToolbar();

    fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));

    await waitFor(() => {
      expect(readLinkSearch()).toMatchObject({
        filtering: { rules: [dateRule("2026-03-29", "2026-05-02")] },
      });
    }, BUILDER_WAIT);
  });
});
