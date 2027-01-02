import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readServedApi } from "../../../testing/calendar/calendar-api/calendar-api";
import {
  FIXTURE_ATTRIBUTES,
  FIXTURE_EVENTS,
} from "../../../testing/calendar/calendar-fixture";
import {
  BUILDER_WAIT,
  findMonthEvents,
} from "../../../testing/calendar/calendar-page";
import {
  dateParameter,
  monthParameter,
  selectingParameter,
} from "../../../testing/event-filters";
import {
  forgetCachedReads,
  renderCalendarRoute,
} from "../../../testing/render-route";
import { getRouter } from "../../router";

// The route helper builds its own router, so the one it built is kept to read the link from.
vi.mock(import("../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

// Each test renders the whole route, which a loaded continuous integration runner needs seconds for.
vi.setConfig({ testTimeout: 45_000 });

const GROUP = encodeURIComponent(JSON.stringify({ facets: ["year", "month"] }));
const TABLE_DAYS = `/?layout=table&grouping=${GROUP}`;
const TABLE = `${TABLE_DAYS}&${dateParameter("2026-03-01", "2026-03-30")}`;

/**
 * The strip of a name, once drawn.
 */
async function findStrip(name: string): Promise<HTMLElement> {
  return screen.findByRole("group", { name }, BUILDER_WAIT);
}

/**
 * The link's filter as the link carries it: no key without a value.
 */
function readCarriedFilter(): string {
  return JSON.stringify(readLink()["filtering"]);
}

/**
 * The link's search, as the router holds it.
 */
function readLink(): Record<string, unknown> {
  const router = vi.mocked(getRouter).mock.results.at(-1)?.value;

  if (router === undefined) {
    throw new Error("No route has been rendered");
  }

  return router.state.location.search;
}

describe("the query bar", () => {
  describe("the Settings menu", () => {
    afterEach(() => {
      cleanup();
    });

    it("draws a row of the Settings menu as the Layout menu's", async () => {
      await renderCalendarRoute(TABLE);

      const classesOfFirstRow = async (menu: string): Promise<string> => {
        fireEvent.click(await screen.findByRole("button", { name: menu }));

        const list = await screen.findByLabelText(`${menu} menu`);
        const [row] = await within(list).findAllByTestId("query-option");

        fireEvent.keyDown(document.body, { key: "Escape" });
        await waitFor(() => {
          expect(screen.queryByLabelText(`${menu} menu`)).toBeNull();
        });

        return row?.className ?? "";
      };
      const layout = await classesOfFirstRow("Layout");

      await expect(classesOfFirstRow("Settings")).resolves.toBe(layout);
    });
  });

  describe("an answer the site has never heard of", () => {
    const api = {
      attributes: [
        ...FIXTURE_ATTRIBUTES,
        { icon: "ghost", id: "mood", name: "Mood", parentId: null },
        { icon: "cat", id: "mood_zany", name: "Zany", parentId: "mood" },
      ],
      events: FIXTURE_EVENTS.map((event) => ({
        ...event,
        attributeIds: [...event.attributeIds, "mood_zany"],
      })),
    };

    afterEach(() => {
      cleanup();
    });

    /**
     * Opens a menu over the table, giving what finds a row by searching its name.
     */
    async function openMenu(
      menu: string,
    ): Promise<(name: string) => Promise<HTMLElement>> {
      // The table sorts only by the columns it shows.
      const columns = selectingParameter(["name", "mood"]);

      await renderCalendarRoute(`${TABLE}&${columns}`, { api });

      fireEvent.click(
        await screen.findByRole("button", { name: menu }, BUILDER_WAIT),
      );
      const list = within(await screen.findByLabelText(`${menu} menu`));

      return async (name) => {
        const search = within(list.getByTestId("query-search"));
        fireEvent.change(search.getByRole("combobox"), {
          target: { value: name },
        });

        return screen.findByRole("treeitem", {
          name: new RegExp(`^${name}`, "u"),
        });
      };
    }

    it.each(["Group", "Sort", "Select", "Filter"])(
      "offers its attribute in the %s menu, by its name and icon",
      async (menu) => {
        const findRow = await openMenu(menu);
        const field = await findRow("Mood");

        await waitFor(() => {
          expect(field.querySelector(".lucide-ghost")).not.toBeNull();
        });
      },
    );

    it("offers its value in the Filter menu, drawn", async () => {
      const findRow = await openMenu("Filter");
      const value = await findRow("Zany");

      await waitFor(() => {
        expect(value.querySelector(".lucide-cat")).not.toBeNull();
      });
    });

    it("draws a pill of its value", async () => {
      const group = encodeURIComponent(JSON.stringify({ facets: ["mood"] }));

      await renderCalendarRoute(
        `/?layout=calendar-month&grouping=${group}&${monthParameter("2026-03-04")}`,
        { api },
      );

      await expect(findMonthEvents(/./u)).resolves.not.toHaveLength(0);
      const pill = screen
        .getAllByTestId("calendar-group-pill")
        .find((candidate) => candidate.textContent.includes("Zany"));

      expect(pill?.querySelector(".lucide-cat")).toBeInstanceOf(SVGElement);
    });
  });

  describe("alternatives in the link", () => {
    afterEach(() => {
      cleanup();
      forgetCachedReads();
    });

    it("reads rules sharing an either back to the strips, and asks the API for either of them", async () => {
      const rules = [
        {
          either: "or-1",
          field: "body",
          operator: "IS",
          values: ["body-mars"],
        },
        {
          either: "or-1",
          field: "body",
          operator: "IS",
          values: ["body-venus"],
        },
        { field: "text", operator: "CONTAINS", values: ["ingress"] },
      ];
      const days = {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-03-01", "2026-03-30"],
      };

      await renderCalendarRoute(
        `/?layout=table&filtering=${encodeURIComponent(JSON.stringify({ rules: [...rules, days] }))}`,
      );
      const api = readServedApi();
      const strip = await findStrip("Filter");

      await expect(
        within(strip).findByText("or", {}, BUILDER_WAIT),
      ).resolves.toBeDefined();
      expect(readLink()["filtering"]).toStrictEqual({
        rules: [...rules, days],
      });

      await waitFor(() => {
        const sent = api.requests.calendarEvents.find((call) => call.filtering);

        expect(sent?.filtering).toStrictEqual(
          expect.arrayContaining([
            {
              combinator: "OR",
              items: [
                { field: "body", operator: "IS_ANY_OF", values: ["body-mars"] },
                {
                  field: "body",
                  operator: "IS_ANY_OF",
                  values: ["body-venus"],
                },
              ],
            },
            { field: "text", operator: "CONTAINS", values: ["ingress"] },
          ]),
        );
      }, BUILDER_WAIT);
    });
  });

  describe("a duration's units", () => {
    afterEach(() => {
      cleanup();
      forgetCachedReads();
    });

    it("reads both of a link's duration filters back, and asks the API for both", async () => {
      const rules = [
        { field: "duration", operator: "IS", values: ["duration-hour"] },
        { field: "duration", operator: "AT_LEAST", values: ["60"] },
      ];
      const days = {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-03-01", "2026-03-30"],
      };

      await renderCalendarRoute(
        `/?layout=table&filtering=${encodeURIComponent(JSON.stringify({ rules: [...rules, days] }))}`,
      );
      const api = readServedApi();
      const strip = await findStrip("Filter");

      await expect(
        within(strip).findByRole("button", { name: "Hours" }, BUILDER_WAIT),
      ).resolves.toBeDefined();
      expect(within(strip).getByRole("button", { name: "60" })).toBeDefined();
      expect(readLink()["filtering"]).toStrictEqual({
        rules: [...rules, days],
      });

      await waitFor(() => {
        const sent = api.requests.calendarEvents.find((call) => call.filtering);

        expect(sent?.filtering).toStrictEqual(
          expect.arrayContaining([
            {
              field: "duration",
              operator: "IS_ANY_OF",
              values: ["duration-hour"],
            },
            {
              field: "duration",
              operator: "GTE",
              values: ["60"],
            },
          ]),
        );
      }, BUILDER_WAIT);

      // The facet's values open Duration on its units, the ticked one ticked.
      fireEvent.click(within(strip).getByRole("button", { name: "Hours" }));
      const hours = await screen.findByRole("treeitem", { name: /^Hours/u });

      expect(hours.getAttribute("aria-checked")).toBe("true");

      fireEvent.click(screen.getByRole("treeitem", { name: /^Days/u }));
      await waitFor(() => {
        expect(readCarriedFilter()).toBe(
          JSON.stringify({
            rules: [
              { ...rules[0], values: ["duration-hour", "duration-day"] },
              rules[1],
              days,
            ],
          }),
        );
      }, BUILDER_WAIT);
      fireEvent.click(screen.getByRole("treeitem", { name: /^Days/u }));
      await waitFor(() => {
        expect(readCarriedFilter()).toBe(
          JSON.stringify({
            rules: [...rules, days],
          }),
        );
      }, BUILDER_WAIT);
      fireEvent.click(screen.getByRole("treeitem", { name: /^Hours/u }));

      await waitFor(() => {
        expect(readCarriedFilter()).toBe(
          JSON.stringify({
            rules: [rules[1], days],
          }),
        );
      }, BUILDER_WAIT);
    });
  });
});
