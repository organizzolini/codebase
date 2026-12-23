import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadCalendar } from "../../../../src/components/calendar-page/components/index-calendar/calendar-loader.utilities";
import { resetFollowing } from "../../../../src/components/calendar-page/components/index-calendar/hooks/use-index-calendar/calendar-follow.utilities";
import { createLevelsLink } from "../../../metrics/calendar-links";
import { renderCalendarRoute } from "../../../render-route";
import { setViewportWidth } from "../../../viewport";
import { createBusyEvents, FIXTURE_EVENTS } from "../../calendar-fixture";
import {
  BUILDER_WAIT,
  findDisplayRow,
  findDisplaySymbol,
  findMonthEvent,
  findPickedDisplaySymbol,
  findToolbar,
  pickCalendarLayout,
  queryMonthEvent,
} from "../../calendar-page";
import {
  isCalendarEventsEventPageCall,
  isCalendarEventsTotalsCall,
  readCalendarEventsDays,
  readServedApi,
} from "../calendar-api";

import {
  ALL_EVENTS,
  createGate,
  getRenderedRouter,
  settle,
} from "./calendar-route-helpers";

import type * as CalendarLoader from "../../../../src/components/calendar-page/components/index-calendar/calendar-loader.utilities";

// The loader's reads are counted through the spy, which still reads.
vi.mock(
  import("../../../../src/components/calendar-page/components/index-calendar/calendar-loader.utilities"),
  async (importOriginal) => {
    const original = await importOriginal();

    return { ...original, loadCalendar: vi.fn(original.loadCalendar) };
  },
);

// The route helper builds its own router, so the one it built is kept for
// a test that navigates it.
vi.mock(import("../../../../src/router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

// Tests that make several loads in a row take over 3 seconds in a full coverage
// run, and a cold CI runner can be over three times slower: too close to the
// project's 15 seconds.
vi.setConfig({ testTimeout: 45_000 });

/**
 * How many reads the mock API has answered or is answering, of every kind the loader sends.
 */
function countRequests(): number {
  return readServedApi().requests.calendarEvents.length;
}

describe("index", () => {
  beforeEach(() => {
    resetFollowing();
  });

  describe("what the layout reads decides a reload", () => {
    it("draws the symbols and the colors turned on or off on the month at once, and sends no request", async () => {
      await renderCalendarRoute("/?layout=month&layout.date=2026-03-01");
      const router = getRenderedRouter();

      await screen.findByRole("grid", { name: "March 2026" });
      await settle();

      const sent = countRequests();
      const loads = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(await findDisplayRow("Colors"));
      await waitFor(() => {
        expect(router.state.location.search).toMatchObject({
          "layout.colors": false,
        });
      });
      fireEvent.click(await findDisplaySymbol("Emojis"));
      await findPickedDisplaySymbol("Emojis");
      await waitFor(() => {
        expect(
          screen
            .getByRole("treeitem", { name: /^Colors/u })
            .getAttribute("aria-selected"),
        ).toBe("false");
      });
      await new Promise((resolve) => {
        setTimeout(resolve, 400);
      });

      expect(screen.getByRole("grid", { name: "March 2026" })).toBeDefined();
      expect(countRequests()).toBe(sent);
      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(loads);
    });

    it("reloads when the colors are picked on the table, which selects the tags they read", async () => {
      await renderCalendarRoute("/?layout=table&layout.date=2026-03-01");
      await settle();

      const loads = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(await findDisplayRow("Colors"));

      await waitFor(() => {
        expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(loads + 1);
      }, BUILDER_WAIT);
    });

    it("reads a comparison set on the month once Charts is opened", async () => {
      await renderCalendarRoute(
        "/?layout=month&layout.date=2026-03-01&layout.compare=true",
      );
      await screen.findByRole("grid", { name: "March 2026" });
      await settle();

      expect(
        readServedApi().requests.calendarEvents.filter(
          isCalendarEventsTotalsCall,
        ),
      ).toHaveLength(0);

      await pickCalendarLayout("Charts");

      await waitFor(() => {
        expect(
          readServedApi().requests.calendarEvents.filter(
            isCalendarEventsTotalsCall,
          ).length,
        ).toBeGreaterThan(0);
      }, BUILDER_WAIT);

      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsTotalsCall)
          .map((call) => readCalendarEventsDays(call.filtering)),
      ).toStrictEqual([
        ["2026-03-01", "2026-03-31"],
        ["2026-01-29", "2026-02-28"],
      ]);
    });
  });

  describe("a link that arrives while a load runs", () => {
    it("ends on the second month's own load after two steps in one load", async () => {
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-01${ALL_EVENTS}`,
        {
          api: { eventPagesDelay: 400 },
        },
      );
      const toolbar = await findToolbar();
      const first = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
      // Read afresh, as the toolbar may be drawn anew once the link moves.
      await screen.findByRole("grid", { name: "April 2026" });
      fireEvent.click(
        within(screen.getByTestId("calendar-toolbar")).getByRole("button", {
          name: /Next/u,
        }),
      );

      await screen.findByRole("grid", { name: "May 2026" }, BUILDER_WAIT);

      // May holds no events, which only May's own load can say.
      await expect(
        screen.findByText("No events this month", {}, BUILDER_WAIT),
      ).resolves.toBeDefined();
      expect(queryMonthEvent(/^Mars Square Saturn/u)).toBeNull();
      // One load for each of the two links, at most.
      expect(
        vi.mocked(loadCalendar).mock.calls.length - first,
      ).toBeLessThanOrEqual(2);
    });

    it("ends on the middle month's own data after next, next and previous in one load", async () => {
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-01${ALL_EVENTS}`,
        {
          api: { eventPagesDelay: 400 },
        },
      );
      const toolbar = await findToolbar();
      const first = vi.mocked(loadCalendar).mock.calls.length;

      // April's load waits on its groups through both later clicks, however
      // long each takes to draw.
      const held = readServedApi().hold("groupPages");

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
      await screen.findByRole("grid", { name: "April 2026" });
      await held.requested;
      fireEvent.click(
        within(screen.getByTestId("calendar-toolbar")).getByRole("button", {
          name: /Next/u,
        }),
      );
      await screen.findByRole("grid", { name: "May 2026" });
      fireEvent.click(
        within(screen.getByTestId("calendar-toolbar")).getByRole("button", {
          name: /Previous/u,
        }),
      );
      await screen.findByRole("grid", { name: "April 2026" });
      held.release();

      // April's own data, which March's and May's lack.
      await expect(
        findMonthEvent(/^Mars Square Saturn/u),
      ).resolves.toBeDefined();
      expect(queryMonthEvent(/^Mars Conjunct Venus/u)).toBeNull();
      // One load for each link asked for: a dropped load ends at once, so May's starts before Previous drops it.
      expect(
        vi.mocked(loadCalendar).mock.calls.length - first,
      ).toBeLessThanOrEqual(3);
    });

    it("asks for no further page of the week left behind when two weeks are stepped through in one load, and ends on the last week's data", async () => {
      await renderCalendarRoute(
        `/?layout=week&layout.date=2026-03-05${ALL_EVENTS}`,
        {
          api: {
            eventPagesDelay: 300,
            events: [
              ...FIXTURE_EVENTS,
              ...createBusyEvents("2026-03-12T14:00:00.000Z", 1100),
            ],
          },
        },
      );
      const toolbar = await findToolbar();

      // The next week holds the busy events, three pages of them; its first is on its way when the link moves on.
      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
      await waitFor(() => {
        expect(
          readServedApi().requests.calendarEvents.filter(
            isCalendarEventsEventPageCall,
          ),
        ).toHaveLength(2);
      }, BUILDER_WAIT);
      fireEvent.click(
        within(screen.getByTestId("calendar-toolbar")).getByRole("button", {
          name: /Next/u,
        }),
      );

      await waitFor(() => {
        expect(
          [
            ...document.querySelectorAll('[data-slot="event-calendar-event"]'),
          ].some((drawn) => drawn.textContent.includes("Body")),
        ).toBe(true);
      }, BUILDER_WAIT);
      await settle();

      expect(
        readServedApi()
          .requests.calendarEvents.filter(isCalendarEventsEventPageCall)
          .filter((request) => (request.pagination?.page ?? 1) > 1),
      ).toHaveLength(0);
      // The busy events, with no tag, are the left week's alone.
      expect(
        [
          ...document.querySelectorAll('[data-slot="event-calendar-event"]'),
        ].some((drawn) => drawn.textContent.includes("Other")),
      ).toBe(false);
    });

    it("keeps the data of a load a change to the sky link arrives during, and sends no second load", async () => {
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-01${ALL_EVENTS}`,
        {
          api: { eventPagesDelay: 400 },
        },
      );
      const router = getRenderedRouter();
      const toolbar = await findToolbar();
      const first = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
      await screen.findByRole("grid", { name: "April 2026" });
      await router.navigate({
        search: (previous) => ({ ...previous, "skyfield.lat": 51.5 }),
        to: "/",
      });

      await expect(
        findMonthEvent(/^Mars Square Saturn/u),
      ).resolves.toBeDefined();

      await new Promise((resolve) => {
        setTimeout(resolve, 600);
      });

      expect(vi.mocked(loadCalendar).mock.calls.length - first).toBe(1);
      expect(router.state.location.search).toMatchObject({
        "layout.date": "2026-04-01",
        "skyfield.lat": 51.5,
      });
    });

    it("keeps the data of a load a group opens during, and sends no second load", async () => {
      await renderCalendarRoute(createLevelsLink("table"), {
        api: { groupPagesDelay: 300 },
      });
      const router = getRenderedRouter();
      await screen.findAllByRole("button", { name: /2026/u }, BUILDER_WAIT);
      const first = vi.mocked(loadCalendar).mock.calls.length;

      await router.navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-03-02" }),
        to: "/",
      });
      await router.navigate({
        search: (previous) => ({ ...previous, open: ["/0:2026"] }),
        to: "/",
      });

      await waitFor(() => {
        expect(
          document.querySelector("section")?.getAttribute("aria-busy"),
        ).toBe("false");
      }, BUILDER_WAIT);
      await new Promise((resolve) => {
        setTimeout(resolve, 600);
      });

      expect(vi.mocked(loadCalendar).mock.calls.length - first).toBe(1);
      expect(router.state.location.search).toMatchObject({
        open: ["/0:2026"],
      });
    });

    it("leaves the first link's data on screen when the link changes during the first load, until the next reload reads it", async () => {
      const original = await vi.importActual<typeof CalendarLoader>(
        "../../../../src/components/calendar-page/components/index-calendar/calendar-loader.utilities",
      );
      const gate = createGate();

      // The first load waits for the test, and nothing else navigates, so nothing reloads it.
      vi.mocked(loadCalendar).mockImplementationOnce(
        async (client, search, signal) => {
          await gate.wait;

          return original.loadCalendar(client, search, signal);
        },
      );
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-01${ALL_EVENTS}`,
        {
          waitForLoad: false,
        },
      );
      const router = getRenderedRouter();

      await screen.findByRole("status", {}, BUILDER_WAIT);
      void router.navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-04-01" }),
        to: "/",
      });
      await waitFor(() => {
        expect(router.state.location.search).toMatchObject({
          "layout.date": "2026-04-01",
        });
      });
      gate.open();
      await settle();

      // The router asks `shouldReload` only of a match that has loaded, so April was joined unseen.
      expect(
        router.state.matches.at(-1)?.loaderData?.anchor.toISOString(),
      ).toContain("2026-03");
      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(1);

      await router.invalidate();
      await waitFor(() => {
        expect(
          router.state.matches.at(-1)?.loaderData?.anchor.toISOString(),
        ).toContain("2026-04");
      }, BUILDER_WAIT);

      expect(
        vi
          .mocked(loadCalendar)
          .mock.calls.map(([, search]) => search["layout.date"]),
      ).toStrictEqual(["2026-03-01", "2026-04-01"]);
    });

    it("shows the first link's own data on stepping back to it after its dropped load ends last", async () => {
      const original = await vi.importActual<typeof CalendarLoader>(
        "../../../../src/components/calendar-page/components/index-calendar/calendar-loader.utilities",
      );
      const gate = createGate();

      // The first load waits, so it ends after the second link's own load.
      vi.mocked(loadCalendar).mockImplementationOnce(async (client, search) => {
        await gate.wait;

        return original.loadCalendar(client, search);
      });
      await renderCalendarRoute(
        `/?layout=month&layout.date=2026-03-01${ALL_EVENTS}`,
        {
          waitForLoad: false,
        },
      );
      const router = getRenderedRouter();

      await screen.findByRole("status", {}, BUILDER_WAIT);
      void router.navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-04-01" }),
        to: "/",
      });
      // The router starts no new load for the link, which joins the first; a reload does, and drops the first.
      await waitFor(() => {
        expect(router.state.location.search).toMatchObject({
          "layout.date": "2026-04-01",
        });
      });
      void router.invalidate();
      await screen.findByRole("grid", { name: "April 2026" }, BUILDER_WAIT);

      await expect(
        findMonthEvent(/^Mars Square Saturn/u),
      ).resolves.toBeDefined();

      gate.open();
      await new Promise((resolve) => {
        setTimeout(resolve, 300);
      });
      await router.navigate({
        search: (previous) => ({ ...previous, "layout.date": "2026-03-01" }),
        to: "/",
      });

      await screen.findByRole("grid", { name: "March 2026" }, BUILDER_WAIT);
      // March is read again, as the page holds April's data, not March's.
      await waitFor(() => {
        expect(
          vi
            .mocked(loadCalendar)
            .mock.calls.map(([, search]) => search["layout.date"])
            .at(-1),
        ).toBe("2026-03-01");
      }, BUILDER_WAIT);

      await expect(
        findMonthEvent(/^Mars Conjunct Venus/u),
      ).resolves.toBeDefined();
      expect(queryMonthEvent(/^Mars Square Saturn/u)).toBeNull();
    });

    it("draws the Charts after the Table is picked and then the Charts, during the Table's load", async () => {
      await renderCalendarRoute(createLevelsLink("charts"), {
        api: { groupPagesDelay: 300 },
      });
      await screen.findAllByRole("button", { name: "2026: 4" }, BUILDER_WAIT);

      await pickCalendarLayout("Table");
      await pickCalendarLayout("Charts");

      await expect(
        screen.findAllByRole("button", { name: "2026: 4" }, BUILDER_WAIT),
      ).resolves.not.toHaveLength(0);

      await waitFor(() => {
        expect(
          screen.queryByRole("status", { name: /Loading charts/u }),
        ).toBeNull();
      }, BUILDER_WAIT);
    });

    it("sends exactly one load for an ordinary navigation", async () => {
      await renderCalendarRoute("/?layout=month&layout.date=2026-03-01");
      const toolbar = await findToolbar();
      const first = vi.mocked(loadCalendar).mock.calls.length;

      fireEvent.click(within(toolbar).getByRole("button", { name: /Next/u }));
      await screen.findByRole("grid", { name: "April 2026" });
      await waitFor(() => {
        expect(
          document.querySelector("section")?.getAttribute("aria-busy"),
        ).toBe("false");
      }, BUILDER_WAIT);
      await new Promise((resolve) => {
        setTimeout(resolve, 300);
      });

      expect(vi.mocked(loadCalendar).mock.calls.length - first).toBe(1);
    });

    it("sends no more loads after a failed one until Retry", async () => {
      await renderCalendarRoute(createLevelsLink("table"), {
        api: { groupPagesError: "The groups are down" },
      });
      await screen.findByText("The events could not be loaded");
      const failed = vi.mocked(loadCalendar).mock.calls.length;

      await new Promise((resolve) => {
        setTimeout(resolve, 400);
      });

      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(failed);

      fireEvent.click(screen.getByRole("button", { name: "Retry" }));

      await waitFor(() => {
        expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(failed + 1);
      });
      await new Promise((resolve) => {
        setTimeout(resolve, 400);
      });

      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(failed + 1);
    });

    it("reloads when the width changes the layout a link with no layout opens on", async () => {
      await renderCalendarRoute("/?layout.date=2026-03-01");
      await screen.findByRole("grid", { name: "March 2026" });
      const first = vi.mocked(loadCalendar).mock.calls.length;

      setViewportWidth(375);

      await waitFor(() => {
        expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(first + 1);
      }, BUILDER_WAIT);

      expect(screen.queryByRole("grid", { name: "March 2026" })).toBeNull();
    });

    it("does not reload for a width change when the link names its layout", async () => {
      await renderCalendarRoute("/?layout=month&layout.date=2026-03-01");
      await screen.findByRole("grid", { name: "March 2026" });
      const first = vi.mocked(loadCalendar).mock.calls.length;

      setViewportWidth(375);
      await new Promise((resolve) => {
        setTimeout(resolve, 400);
      });

      expect(vi.mocked(loadCalendar)).toHaveBeenCalledTimes(first);
    });
  });
});
