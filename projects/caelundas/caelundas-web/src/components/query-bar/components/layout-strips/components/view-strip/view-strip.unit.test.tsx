import { defaultParseSearch } from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

const ASPECTS = VIEWS.find((view) => view.id === "aspects");
const LUNAR = VIEWS.find((view) => view.id === "lunar");
const SIGNS = VIEWS.find((view) => view.id === OPENING_VIEW_ID);
const SYNODIC = VIEWS.find((view) => view.id === "synodic");
const SOLAR = VIEWS.find((view) => view.id === "solar");
const TERRESTRIAL = VIEWS.find((view) => view.id === "terrestrial");
const ECLIPSES = VIEWS.find((view) => view.id === "eclipses");

// Every body and point in rank order: luminaries, planets, asteroids, then points.
const EXPECTED_BODIES = `
  body_luminary_sun body_luminary_moon
  body_planet_mercury body_planet_venus body_planet_mars body_planet_jupiter
  body_planet_saturn body_planet_uranus body_planet_neptune body_planet_pluto
  body_asteroid_ceres body_asteroid_pallas body_asteroid_juno body_asteroid_vesta
  body_asteroid_chiron body_asteroid_astraea body_asteroid_hebe body_asteroid_hygiea
  body_asteroid_pholus body_asteroid_nessus body_asteroid_typhon body_asteroid_ixion
  body_asteroid_quaoar body_asteroid_sedna body_asteroid_orcus body_asteroid_haumea
  body_asteroid_eris body_asteroid_makemake body_asteroid_gonggong
  body_point_earth-aphelion body_point_earth-perihelion
  body_point_interpolated-lunar-apogee body_point_interpolated-lunar-perigee
  body_point_lilith body_point_lunar-apogee
  body_point_mean-lunar-node body_point_north-lunar-node
  body_point_mercury-aphelion body_point_mercury-north-node body_point_mercury-perihelion body_point_mercury-empty-focus body_point_mercury-south-node
  body_point_venus-aphelion body_point_venus-north-node body_point_venus-perihelion body_point_venus-empty-focus body_point_venus-south-node
  body_point_mars-aphelion body_point_mars-north-node body_point_mars-perihelion body_point_mars-empty-focus body_point_mars-south-node
  body_point_jupiter-aphelion body_point_jupiter-north-node body_point_jupiter-perihelion body_point_jupiter-empty-focus body_point_jupiter-south-node
  body_point_saturn-aphelion body_point_saturn-north-node body_point_saturn-perihelion body_point_saturn-empty-focus body_point_saturn-south-node
  body_point_uranus-aphelion body_point_uranus-north-node body_point_uranus-perihelion body_point_uranus-empty-focus body_point_uranus-south-node
  body_point_neptune-aphelion body_point_neptune-north-node body_point_neptune-perihelion body_point_neptune-empty-focus body_point_neptune-south-node
  body_point_pluto-aphelion body_point_pluto-north-node body_point_pluto-perihelion body_point_pluto-empty-focus body_point_pluto-south-node
  body_point_andromeda-galaxy body_point_cmb-dipole-apex body_point_crab-nebula
  body_point_dipole-repeller body_point_galactic-center body_point_galactic-north-pole
  body_point_great-attractor body_point_orion-nebula body_point_pleiades
  body_point_shapley-attractor body_point_solar-apex body_point_supergalactic-center
`
  .trim()
  .split(/\s+/u);

// Every body but the Sun and the planets, which the Aspects view drops.
const OMITTED_BODIES = EXPECTED_BODIES.filter(
  (key) => key !== "body_luminary_sun" && !key.startsWith("body_planet_"),
);

function bodyGroup(
  search: undefined | ViewSearch,
): NonNullable<ViewSearch["group"]>[number] | undefined {
  return search?.group?.find((group) => group.field === "body");
}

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

  // Picking a grouping writes no filter rule, so each view names its own.
  it("names in its filter every root it groups by, bodies apart", () => {
    const missing = VIEWS.flatMap((view) => {
      const named = new Set(
        view.search.filter?.rules.flatMap((rule) =>
          rule.type === "rule" && rule.operator === "is_any_of"
            ? rule.path
            : [],
        ),
      );

      return (view.search.group ?? [])
        .map((level) => level.field)
        .filter((field) => field !== "body" && !named.has(field));
    });

    expect(missing).toStrictEqual([]);
  });

  it("groups Aspects by pattern alone, without the Moon, asteroids or points", () => {
    expect(ASPECTS?.search).toStrictEqual({
      filter: {
        combinator: "and",
        id: "view-aspects",
        rules: [
          {
            id: "view-aspects-kept",
            operator: "is_any_of",
            path: ["aspect"],
            type: "rule",
            value: ["aspect_simple", "aspect_compound"],
          },
          {
            id: "view-aspects-omit-bodies",
            operator: "is_none_of",
            path: ["body"],
            type: "rule",
            value: OMITTED_BODIES,
          },
          {
            id: "view-omit-boundary",
            operator: "is_none_of",
            path: ["temporality"],
            type: "rule",
            value: ["temporality_perfective_boundary"],
          },
        ],
        type: "group",
      },
      group: [
        {
          field: "aspect",
          tags: [
            "aspect_harmonic_harmonic-1_conjunct",
            "aspect_harmonic_harmonic-6_sextile",
            "aspect_harmonic_harmonic-4_square",
            "aspect_harmonic_harmonic-3_trine",
            "aspect_harmonic_harmonic-2_opposite",
            "aspect_harmonic_harmonic-12_semisextile",
            "aspect_harmonic_harmonic-8_semisquare",
            "aspect_harmonic_harmonic-8_sesquiquadrate",
            "aspect_harmonic_harmonic-12_quincunx",
            "aspect_harmonic_harmonic-11_undecile",
            "aspect_harmonic_harmonic-10_decile",
            "aspect_harmonic_harmonic-9_novile",
            "aspect_harmonic_harmonic-7_septile",
            "aspect_harmonic_harmonic-5_quintile",
            "aspect_harmonic_harmonic-10_tredecile",
            "aspect_harmonic_harmonic-5_biquintile",
            "aspect_compound_triple_grand-trine",
            "aspect_compound_triple_hammer",
            "aspect_compound_triple_t-square",
            "aspect_compound_triple_yod",
            "aspect_compound_quadruple_boomerang",
            "aspect_compound_quadruple_butterfly",
            "aspect_compound_quadruple_cradle",
            "aspect_compound_quadruple_grand-cross",
            "aspect_compound_quadruple_hourglass",
            "aspect_compound_quadruple_kite",
            "aspect_compound_quadruple_mystic-rectangle",
            "aspect_compound_quintuple_pentagram",
            "aspect_compound_sextuple_hexagram",
            "aspect_compound_stellium_3-body",
            "aspect_compound_stellium_4-body",
            "aspect_compound_stellium_5-body",
            "aspect_compound_stellium_6-body",
            "aspect_compound_stellium_7-body",
            "aspect_compound_stellium_8-body",
            "aspect_compound_stellium_9-body",
            "aspect_compound_stellium_10-body",
            "aspect_compound_stellium_11-body",
            "aspect_compound_stellium_12-body",
          ],
        },
      ],
      sort: [
        { direction: "asc", key: "tag", tag: "aspect" },
        { direction: "asc", key: "tag", tag: "body" },
      ],
    });
  });

  it("lists every body and point once, in rank order, in the Signs and Synodic views", () => {
    expect(EXPECTED_BODIES).toHaveLength(89);
    expect(new Set(EXPECTED_BODIES).size).toBe(89);
    expect(bodyGroup(SIGNS?.search)).toStrictEqual({
      field: "body",
      tags: EXPECTED_BODIES,
    });
    expect(bodyGroup(SYNODIC?.search)).toStrictEqual({
      field: "body",
      tags: EXPECTED_BODIES,
    });
  });

  it("omits the south lunar node and the lunar perigee from every view, as the CLI never emits them", () => {
    const serialized = JSON.stringify(VIEWS);

    expect(serialized).not.toContain('"body_point_south-lunar-node"');
    expect(serialized).not.toContain('"body_point_lunar-perigee"');
  });

  it("groups Solar by its yearly tags, without the boundaries", () => {
    expect(SOLAR?.search).toStrictEqual({
      filter: {
        combinator: "and",
        id: "view-solar",
        rules: [
          {
            id: "view-solar-kept",
            operator: "is_any_of",
            path: ["yearly"],
            type: "rule",
            value: [
              "yearly_quarters",
              "yearly_eighths",
              "yearly_hexadecan",
              "yearly_interval",
              "yearly_helios",
            ],
          },
          {
            id: "view-omit-boundary",
            operator: "is_none_of",
            path: ["temporality"],
            type: "rule",
            value: ["temporality_perfective_boundary"],
          },
        ],
        type: "group",
      },
      group: [{ field: "yearly" }],
      sort: [{ direction: "asc", key: "tag", tag: "yearly" }],
    });
  });

  it("groups Terrestrial by its daily tags, without the boundaries", () => {
    expect(TERRESTRIAL?.search).toStrictEqual({
      filter: {
        combinator: "and",
        id: "view-terrestrial",
        rules: [
          {
            id: "view-terrestrial-kept",
            operator: "is_any_of",
            path: ["daily"],
            type: "rule",
            value: ["daily_solar", "daily_lunar", "daily_twilight"],
          },
          {
            id: "view-omit-boundary",
            operator: "is_none_of",
            path: ["temporality"],
            type: "rule",
            value: ["temporality_perfective_boundary"],
          },
        ],
        type: "group",
      },
      group: [{ field: "daily" }],
      sort: [{ direction: "asc", key: "tag", tag: "daily" }],
    });
  });

  it("groups Lunar by its phases and apsides, without the boundaries", () => {
    expect(LUNAR?.search).toStrictEqual({
      filter: {
        combinator: "and",
        id: "view-lunar",
        rules: [
          {
            id: "view-lunar-kept",
            operator: "is_any_of",
            path: ["lunar"],
            type: "rule",
            value: ["lunar_phase", "lunar_apsides"],
          },
          {
            id: "view-omit-boundary",
            operator: "is_none_of",
            path: ["temporality"],
            type: "rule",
            value: ["temporality_perfective_boundary"],
          },
        ],
        type: "group",
      },
      group: [{ field: "lunar" }],
      sort: [{ direction: "asc", key: "tag", tag: "lunar" }],
    });
  });

  it("groups Eclipses by kind, without the boundaries", () => {
    expect(ECLIPSES?.search).toStrictEqual({
      filter: {
        combinator: "and",
        id: "view-eclipses",
        rules: [
          {
            id: "view-eclipses-kept",
            operator: "is_any_of",
            path: ["eclipse"],
            type: "rule",
            value: ["eclipse_solar", "eclipse_lunar"],
          },
          {
            id: "view-omit-boundary",
            operator: "is_none_of",
            path: ["temporality"],
            type: "rule",
            value: ["temporality_perfective_boundary"],
          },
        ],
        type: "group",
      },
      group: [{ field: "eclipse" }],
      sort: [{ direction: "asc", key: "tag", tag: "eclipse" }],
    });
  });

  it("groups Synodic by stage in cycle order, then by body", () => {
    expect(SYNODIC?.search).toStrictEqual({
      filter: {
        combinator: "and",
        id: "view-synodic",
        rules: [
          {
            id: "view-synodic-0",
            operator: "is_any_of",
            path: ["planetary"],
            type: "rule",
            value: ["planetary_synodic"],
          },
          {
            id: "view-omit-boundary",
            operator: "is_none_of",
            path: ["temporality"],
            type: "rule",
            value: ["temporality_perfective_boundary"],
          },
        ],
        type: "group",
      },
      group: [
        {
          field: "planetary",
          tags: [
            "planetary_synodic_conjunction",
            "planetary_synodic_rise-and-set",
            "planetary_synodic_visibility",
            "planetary_synodic_widening",
            "planetary_synodic_elongation",
            "planetary_synodic_brightest",
            "planetary_synodic_opposition",
            "planetary_synodic_closing",
          ],
        },
        {
          field: "body",
          tags: EXPECTED_BODIES,
        },
      ],
      sort: [
        { direction: "asc", key: "tag", tag: "planetary" },
        { direction: "asc", key: "tag", tag: "body" },
      ],
    });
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
      group: [{ field: "sign" }],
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
