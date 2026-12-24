import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { OPENING_VIEW_ID, VIEWS } from "./calendar-views.constants";
import { useCalendarCatalog } from "./use-calendar-catalog";

import type { ViewSearch } from "./use-calendar-catalog.types";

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

const ASPECT_PATTERNS = [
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
  "aspect_simple_declination_parallel",
  "aspect_simple_declination_contraparallel",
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
];

describe(useCalendarCatalog, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () => useCalendarCatalog({ facets: [], layout: "timeline" }),
      { wrapper },
    );

    expect(result.current).toStrictEqual({
      catalog: expect.objectContaining({
        defaultSort: { field: "group", order: "ASCENDING" },
      }),
      filterCatalog: expect.objectContaining({ attributes: expect.anything() }),
    });
  });

  describe("its preset views", () => {
    const searchOf = (id: string): undefined | ViewSearch =>
      VIEWS.find((view) => view.id === id)?.search;
    const withoutBoundaries = {
      field: "temporality",
      operator: "IS_NONE_OF",
      values: ["temporality_perfective_boundary"],
    };

    it("groups Aspects by pattern alone, without the Moon, asteroids or points", () => {
      expect(searchOf("aspects")).toStrictEqual({
        filter: [
          {
            field: "aspect",
            operator: "IS_ANY_OF",
            values: ["aspect_simple", "aspect_compound"],
          },
          { field: "body", operator: "IS_NONE_OF", values: OMITTED_BODIES },
          withoutBoundaries,
        ],
        group: [ASPECT_PATTERNS],
        sort: [
          { field: "aspect", order: "ASCENDING" },
          { field: "body", order: "ASCENDING" },
        ],
      });
    });

    it("lists every body and point once, in rank order, in the Signs and Synodic views", () => {
      expect(EXPECTED_BODIES).toHaveLength(89);
      expect(new Set(EXPECTED_BODIES).size).toBe(89);
      expect(searchOf(OPENING_VIEW_ID)?.group?.[1]).toStrictEqual(
        EXPECTED_BODIES,
      );
      expect(searchOf("synodic")?.group?.[1]).toStrictEqual(EXPECTED_BODIES);
    });

    it("omits the south lunar node and the lunar perigee from every view, as the CLI never emits them", () => {
      const serialized = JSON.stringify(VIEWS);

      expect(serialized).not.toContain('"body_point_south-lunar-node"');
      expect(serialized).not.toContain('"body_point_lunar-perigee"');
    });

    it.each([
      {
        field: "yearly",
        id: "solar",
        values: [
          "yearly_quarters",
          "yearly_eighths",
          "yearly_hexadecan",
          "yearly_interval",
          "yearly_wheel",
          "yearly_light",
          "yearly_helios",
        ],
      },
      {
        field: "daily",
        id: "terrestrial",
        values: ["daily_solar", "daily_lunar", "daily_twilight"],
      },
      { field: "lunar", id: "lunar", values: ["lunar_phase", "lunar_apsides"] },
      {
        field: "eclipse",
        id: "eclipses",
        values: ["eclipse_solar", "eclipse_lunar"],
      },
    ])(
      "groups $id by its $field tags, without the boundaries",
      ({ field, id, values }) => {
        expect(searchOf(id)).toStrictEqual({
          filter: [{ field, operator: "IS_ANY_OF", values }, withoutBoundaries],
          group: [[field]],
          sort: [{ field, order: "ASCENDING" }],
        });
      },
    );

    it("groups Synodic by stage in cycle order, then by body", () => {
      expect(searchOf("synodic")).toStrictEqual({
        filter: [
          {
            field: "planetary",
            operator: "IS_ANY_OF",
            values: ["planetary_synodic"],
          },
          withoutBoundaries,
        ],
        group: [
          [
            "planetary_synodic_conjunction",
            "planetary_synodic_rise-and-set",
            "planetary_synodic_visibility",
            "planetary_synodic_widening",
            "planetary_synodic_elongation",
            "planetary_synodic_brightest",
            "planetary_synodic_opposition",
            "planetary_synodic_closing",
          ],
          EXPECTED_BODIES,
        ],
        sort: [
          { field: "planetary", order: "ASCENDING" },
          { field: "body", order: "ASCENDING" },
        ],
      });
    });
  });
});
