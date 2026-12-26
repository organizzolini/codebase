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

const GROUP = encodeURIComponent(JSON.stringify({ levels: ["year", "month"] }));
const TABLE_DAYS = `/?layout=table&grouping=${GROUP}`;
const TABLE = `${TABLE_DAYS}&${dateParameter("2026-03-01", "2026-03-30")}`;

/**
 * The strip of a test id, once drawn.
 */
async function findStrip(testId: string): Promise<HTMLElement> {
  return screen.findByTestId(testId, {}, BUILDER_WAIT);
}

/**
 * Folds a strip through the ellipsis menu of its facet, named by the label its button carries.
 */
async function foldFrom(strip: HTMLElement, label: string): Promise<void> {
  fireEvent.click(within(strip).getByRole("button", { name: label }));
  fireEvent.click(await screen.findByRole("menuitem", { name: "Fold" }));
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
  describe("folding the query strips", () => {
    afterEach(() => {
      cleanup();
    });

    it("folds Select to its button and a count through a facet's menu, writing it to the link, and unfolds it again", async () => {
      await renderCalendarRoute(TABLE);

      const strip = await findStrip("select-strip");

      await within(strip).findByRole("button", { name: "Start" });
      await foldFrom(strip, "Start");

      const count = await within(strip).findByRole("button", {
        name: /3 facets,/u,
      });

      expect(count.getAttribute("aria-expanded")).toBe("false");
      expect(count.title).toBe("Name, Start, End");
      expect(within(strip).getAllByRole("button")).toHaveLength(2);
      expect(within(strip).queryByRole("button", { name: "Start" })).toBeNull();
      expect(readLink()["folded"]).toStrictEqual(["select"]);

      fireEvent.click(count);

      await within(strip).findByRole("button", { name: "Start" });

      expect(readLink()["folded"]).toBeUndefined();
      expect(within(strip).queryByTestId("strip-fold-button")).toBeNull();
    });

    it("folds the metrics' Select strip in the Charts and the Totals", async () => {
      await renderCalendarRoute(
        `/?layout=charts&${monthParameter("2026-03-04")}&${selectingParameter(["events", "total-duration"])}`,
      );

      const select = await findStrip("select-strip");

      await within(select).findByRole("button", { name: "Events" });
      await foldFrom(select, "Events");
      await within(select).findByRole("button", { name: /2 facets,/u });

      expect(readLink()["folded"]).toStrictEqual(["select"]);
    });

    it("draws a row of the Display menu as the Layout menu's", async () => {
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

      await expect(classesOfFirstRow("Display")).resolves.toBe(layout);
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
        fireEvent.change(list.getByRole("combobox"), {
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
      const group = encodeURIComponent(JSON.stringify({ levels: ["mood"] }));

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
      const strip = await findStrip("filter-strip");

      await expect(
        within(strip).findByText(/^or /u, {}, BUILDER_WAIT),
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
});
