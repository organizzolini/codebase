import { defaultParseSearch } from "@tanstack/react-router";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  createSearchWrapper,
  renderWithSearch,
} from "../../../../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../filter-strip/hooks/use-filter-query/event-filters.constants";
import { validateCalendarSearch } from "../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { ViewStrip } from "./view-strip";
import { OPENING_VIEW_ID, VIEWS } from "./view-strip.constants";

import type { ViewSearch } from "../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";

const LUNAR = VIEWS.find((view) => view.id === "lunar");
const SIGNS = VIEWS.find((view) => view.id === OPENING_VIEW_ID);

const NO_BOUNDARIES = ["tag:temporality", ["temporality_boundary"]];
const NO_MINOR_BODIES = [
  ["tag:body-type", ["body-type_asteroid", "body-type_point"]],
  ["tag:body", ["body_moon"]],
];

/**
 * The rules keeping events of some kinds.
 */
function kinds(...names: string[]): unknown[] {
  return ["tag:event-type", names.map((name) => `event-type_${name}`)];
}

/**
 * What each view's link holds: its rules, grouping and sort.
 */
const LINKS = [
  {
    group: ["simple-aspect"],
    id: "aspects",
    keeps: kinds("simple-aspect"),
    omits: NO_MINOR_BODIES,
    sort: ["simple-aspect", "body"],
  },
  {
    group: ["compound-aspect"],
    id: "compound-aspects",
    keeps: kinds("compound-aspect"),
    omits: NO_MINOR_BODIES,
    sort: ["compound-aspect", "body"],
  },
  {
    group: ["sign", "body"],
    id: "signs",
    keeps: kinds("sign-transit"),
    narrows: ["tag:sign-portion", ["sign-portion_whole"]],
    sort: ["sign", "body"],
  },
  {
    group: ["direction"],
    id: "retrogrades",
    keeps: ["tag:direction", ["direction"]],
    sort: ["direction"],
  },
  {
    group: ["event-type", "year-division"],
    id: "solar",
    keeps: kinds("solar-year", "solar-apsis"),
    sort: ["event-type", "year-division"],
  },
  {
    group: ["event-type"],
    id: "terrestrial",
    keeps: kinds("solar-day", "lunar-day", "twilight"),
    sort: ["event-type"],
  },
  {
    group: ["event-type"],
    id: "lunar",
    keeps: kinds("lunar-phase", "lunar-apsis"),
    sort: ["event-type"],
  },
  {
    group: ["synodic-stage", "body"],
    id: "synodic",
    keeps: kinds("synodic-phase"),
    sort: ["synodic-stage", "body"],
  },
  {
    group: ["eclipse"],
    id: "eclipses",
    keeps: ["tag:eclipse", ["eclipse"]],
    sort: ["eclipse"],
  },
];

function parseHrefSearch(
  element: HTMLElement,
): ReturnType<typeof validateCalendarSearch> {
  const href = element.getAttribute("href") ?? "";
  const query = href.includes("?") ? href.slice(href.indexOf("?")) : "";

  return validateCalendarSearch(defaultParseSearch(query));
}

const DEFAULT_SEARCH: Readonly<Record<string, unknown>> = {
  filter: EMPTY_EVENT_FILTER,
};

async function renderStrip(
  search: Readonly<Record<string, unknown>> = DEFAULT_SEARCH,
): ReturnType<typeof renderWithSearch> {
  return renderWithSearch(<ViewStrip />, search);
}

describe(ViewStrip, () => {
  // The list scrolls its active item into view, which jsdom cannot do.
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  afterAll(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  });

  it("applies its class name", async () => {
    const { wrapper } = await createSearchWrapper({
      filter: EMPTY_EVENT_FILTER,
    });
    render(<ViewStrip className="view-strip" />, { wrapper });
    await screen.findByTestId("view-strip");

    expect(screen.getByTestId("view-strip").className).toBe("view-strip");
  });

  it("renders each view as a link holding its constant filter, group and sort", async () => {
    await renderStrip({
      filter: EMPTY_EVENT_FILTER,
      "layout.date": "2026-03-01",
      page: 2,
      "skyfield.lat": 51.5,
    });

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    await screen.findByLabelText("View menu");

    const links = screen.getAllByRole("link");

    expect(links).toHaveLength(VIEWS.length);

    for (const [index, view] of VIEWS.entries()) {
      const link = links[index];

      expect(link?.textContent).toContain(view.name);

      const parsed = parseHrefSearch(link ?? document.body);
      const expected: ViewSearch = view.search;

      expect({
        filter: parsed.filter,
        group: parsed.group,
        sort: parsed.sort,
      }).toStrictEqual({
        filter: expected.filter,
        group: expected.group,
        sort: expected.sort,
      });
      expect(parsed["layout.date"]).toBe("2026-03-01");
      expect(parsed["skyfield.lat"]).toBe(51.5);
      expect(parsed.page).toBeUndefined();
    }
  });

  it("names every view but All Events in the table of links", () => {
    expect(
      VIEWS.map((view) => view.id).filter((id) => id !== "all-events"),
    ).toStrictEqual(LINKS.map((link) => link.id));
  });

  it.each(LINKS)(
    "holds only its own keys in the $id link",
    ({ group, id, keeps, narrows, omits = [], sort }) => {
      const search = VIEWS.find((view) => view.id === id)?.search;
      const rules = search?.filter?.rules ?? [];

      expect(
        rules.map((rule) =>
          rule.type === "rule" ? [rule.path[0], rule.value] : rule,
        ),
      ).toStrictEqual([
        keeps,
        ...(narrows === undefined ? [] : [narrows]),
        ...omits,
        NO_BOUNDARIES,
      ]);
      expect(search?.group).toStrictEqual(
        group.map((field) => ({ field: `tag:${field}` })),
      );
      expect(search?.sort).toStrictEqual(
        sort.map((field) => ({
          direction: "asc",
          key: "tag",
          tag: `tag:${field}`,
        })),
      );
    },
  );

  it.each(VIEWS)("recognizes the $name link when opened", async (view) => {
    await renderStrip({ filter: EMPTY_EVENT_FILTER });
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    await screen.findByLabelText("View menu");
    const link = screen.getAllByRole("link")[VIEWS.indexOf(view)];
    const { filter, group, sort } = parseHrefSearch(link ?? document.body);

    cleanup();
    await renderStrip({ filter, group, sort });

    expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
      `View${view.name}`,
    );
  });

  it("reads a view's name on the facet and marks its link active only while all three match", async () => {
    const signsSearch = SIGNS?.search ?? { filter: EMPTY_EVENT_FILTER };
    const { setSearch } = await renderStrip({ ...signsSearch });

    expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
      "ViewSigns",
    );

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    const activeLink = await screen.findByRole("link", { name: /^Signs/u });

    expect(activeLink.getAttribute("aria-current")).toBe("page");
    expect(
      screen
        .getAllByRole("link")
        .filter((link) => link.getAttribute("aria-current") === "page"),
    ).toHaveLength(1);

    await setSearch({
      ...signsSearch,
      filter: EMPTY_EVENT_FILTER,
    });

    await waitFor(() => {
      expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
        "ViewCustom",
      );
    });

    await setSearch({
      ...signsSearch,
      group: [{ field: "tag:sign" }],
    });

    await waitFor(() => {
      expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
        "ViewCustom",
      );
    });

    await setSearch({
      ...signsSearch,
      sort: [{ direction: "desc", key: "count" }],
    });

    await waitFor(() => {
      expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
        "ViewCustom",
      );
    });
  });

  it("names All Events when nothing is filtered, grouped or sorted", async () => {
    await renderStrip({ filter: EMPTY_EVENT_FILTER });

    expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
      "ViewAll Events",
    );
  });

  it("names Custom when rendered directly with an empty search", async () => {
    await renderStrip({});

    expect(screen.getByRole("group", { name: "View" }).textContent).toBe(
      "ViewCustom",
    );
  });

  it("applies the filter, group and sort of the view picked", async () => {
    const { getSearch } = await renderStrip({ filter: EMPTY_EVENT_FILTER });

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(await screen.findByRole("link", { name: /^Lunar/u }));

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual(LUNAR?.search.sort);
    });

    expect(getSearch().filter).toStrictEqual(LUNAR?.search.filter);
    expect(getSearch().group).toStrictEqual(LUNAR?.search.group);
  });

  it("clears all three to All Events when All Events is picked", async () => {
    const { getSearch } = await renderStrip({ ...LUNAR?.search });

    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(await screen.findByRole("link", { name: /All Events/u }));

    await waitFor(() => {
      expect(getSearch().sort).toBeUndefined();
    });

    expect(getSearch().filter).toStrictEqual(EMPTY_EVENT_FILTER);
    expect(getSearch().group).toBeUndefined();
  });

  it("opens its list from the facet as well as the button", async () => {
    await renderStrip({ filter: EMPTY_EVENT_FILTER });
    fireEvent.click(screen.getByRole("button", { name: "All Events" }));

    await expect(screen.findByTestId("query-menu-tree")).resolves.toBeDefined();
  });

  it("searches views, and gives its one facet no ellipsis", async () => {
    await renderStrip({ filter: EMPTY_EVENT_FILTER });
    fireEvent.click(screen.getByRole("button", { name: "View" }));

    await expect(
      screen.findByPlaceholderText("Search views..."),
    ).resolves.toBeDefined();
    expect(screen.queryByTestId("query-facet-ellipsis")).toBeNull();
  });

  it("closes its menu once a view is picked", async () => {
    await renderStrip({ filter: EMPTY_EVENT_FILTER });
    fireEvent.click(screen.getByRole("button", { name: "View" }));
    fireEvent.click(await screen.findByRole("link", { name: /^Lunar/u }));

    await waitFor(() => {
      expect(screen.queryByLabelText("View menu")).toBeNull();
    });
  });

  it("closes the menu the facet opened once a view is picked", async () => {
    await renderStrip({ filter: EMPTY_EVENT_FILTER });
    fireEvent.click(screen.getByRole("button", { name: "All Events" }));
    fireEvent.click(await screen.findByRole("link", { name: /^Lunar/u }));

    await waitFor(() => {
      expect(screen.queryByLabelText("All Events menu")).toBeNull();
    });
  });

  it("navigates via the highlighted view link on Enter in the search box", async () => {
    const { getSearch } = await renderStrip({ filter: EMPTY_EVENT_FILTER });

    fireEvent.click(screen.getByRole("button", { name: "View" }));

    const input = await screen.findByPlaceholderText("Search views...");

    fireEvent.change(input, { target: { value: "Lunar" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual(LUNAR?.search.sort);
    });
    await waitFor(() => {
      expect(screen.queryByLabelText("View menu")).toBeNull();
    });
  });
});
