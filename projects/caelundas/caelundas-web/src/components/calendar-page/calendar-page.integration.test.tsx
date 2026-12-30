import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { caelundasApi } from "../../../testing/api/caelundas-api";
import { installPageClock } from "../../../testing/browser/page-clock";
import {
  readServedApi,
  serveCalendarApi,
} from "../../../testing/calendar/calendar-api/calendar-api";
import { createGate } from "../../../testing/calendar/calendar-api/index-route/calendar-route-helpers";
import {
  BUILDER_WAIT,
  findToolbar,
} from "../../../testing/calendar/calendar-page";
import {
  dateRule,
  filteringParameter,
  filterRule,
} from "../../../testing/event-filters";
import {
  readLinkSearch,
  renderCalendarRoute,
} from "../../../testing/render-route";
import { AttributesDocument } from "../../graphql/generated/operations";

const RULES = filteringParameter([
  dateRule("2026-03-01"),
  filterRule("body", "IS", ["body-mars"]),
]);

/** The valuedAttributes a strip of the toolbar names. */
async function findStripText(name: string): Promise<null | string> {
  const toolbar = within(await findToolbar());
  const strip = await toolbar.findByRole("group", { name });

  return strip.textContent;
}

/** Holds the attributes until released, the reads beside them answering. */
function holdAttributes(): () => void {
  const gate = createGate();

  serveGraphqlApi(
    // Once it is open, the calendar's own answer is given.
    caelundasApi.query(AttributesDocument, async () => gate.wait),
  );

  return gate.open;
}

describe("the calendar page while its first events load", () => {
  beforeEach(() => {
    installPageClock();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("names a bare link's opening view and what it selects over the skeleton", async () => {
    const api = serveCalendarApi({ hang: true });

    await renderCalendarRoute("/?layout=calendar-month", {
      api,
      waitForLoad: false,
    });

    await expect(findStripText("View")).resolves.toBe("ViewSigns");
    await expect(findStripText("Group")).resolves.toContain("Sign");
    await expect(findStripText("Group")).resolves.toContain("Body");
    await expect(findStripText("Filter")).resolves.toContain("Event type");
    expect(screen.getByTestId("layout-loading")).toBeDefined();
  });

  it("changes the query being loaded, the toolbar never drawn anew", async () => {
    const api = serveCalendarApi();
    const release = holdAttributes();

    await renderCalendarRoute(`/?layout=calendar-month&${RULES}`, {
      api,
      waitForLoad: false,
    });
    const toolbar = await findToolbar();

    fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));

    await waitFor(() => {
      expect(JSON.stringify(readLinkSearch()["filtering"])).toContain(
        "2026-05-02",
      );
    });
    expect(screen.getByTestId("layout-loading")).toBeDefined();
    // What was asked first is not read: nothing past the attributes was.
    expect(
      readServedApi().requests.calendarEvents.filter(
        ({ grouping }) => grouping !== undefined,
      ),
    ).toStrictEqual([]);

    release();

    await waitFor(() => {
      expect(screen.queryByTestId("layout-loading")).toBeNull();
    }, BUILDER_WAIT);

    expect(screen.getByRole("grid", { name: "April 2026" })).toBeDefined();
    await expect(findToolbar()).resolves.toBe(toolbar);
  });

  it("keeps the table's page strip and columns", async () => {
    const api = serveCalendarApi({ hang: true });

    await renderCalendarRoute(`/?layout=table&${RULES}`, {
      api,
      waitForLoad: false,
    });

    await expect(findStripText("Select")).resolves.toContain("Name");
    await expect(findStripText("Page")).resolves.toContain("Page 1");
    await expect(findStripText("Filter")).resolves.toContain("Mars");
  });
});
