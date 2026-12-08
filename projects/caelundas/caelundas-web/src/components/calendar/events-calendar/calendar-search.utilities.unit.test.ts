import { describe, expect, it } from "vitest";

import {
  facet as createFacet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";

import {
  createTagOptions,
  describeRoot,
  getCalendarReloadKey,
  listOfferedValues,
  readCalendarSearch,
  validateCalendarSearch,
} from "./calendar-search.utilities";

describe("calendar search", () => {
  describe(validateCalendarSearch, () => {
    it("composes the query, layout and skyfield readers", () => {
      const search = validateCalendarSearch({
        layout: "table",
        "layout.date": "2026-03-01",
        "select.columns": ["name"],
        "skyfield.lat": 10,
        sort: [{ direction: "asc", key: "name" }],
      });

      expect(search).toMatchObject({
        layout: "table",
        "layout.date": "2026-03-01",
        "select.columns": ["name"],
        "skyfield.lat": 10,
        sort: [{ direction: "asc", key: "name" }],
      });
    });

    it("opens a stale link on its defaults, ignoring the keys it no longer knows", () => {
      const stale = {
        ad: "c",
        color: { field: "tag:type" },
        colors: false,
        columns: ["name"],
        compare: true,
        date: "2026-03-01",
        metrics: ["events"],
        "sky.surfaceOpacity": 0.7,
        "skyfield.surfaceOpacity": 0.7,
        symbols: "emojis",
      };

      expect(validateCalendarSearch(stale)).toStrictEqual(
        validateCalendarSearch({}),
      );
    });
  });

  describe(readCalendarSearch, () => {
    it("leaves the backdrop's keys out, so a sky change does not re-render the page", () => {
      expect(readCalendarSearch({ "skyfield.lat": 10 })).not.toHaveProperty(
        "skyfield.lat",
      );
    });
  });

  describe(getCalendarReloadKey, () => {
    it("keeps the sky keys out of what decides a reload", () => {
      expect(
        getCalendarReloadKey({
          "layout.date": "2026-03-01",
          "skyfield.lat": 10,
        }),
      ).toBe(
        getCalendarReloadKey({
          "layout.date": "2026-03-01",
          "skyfield.lat": 20,
        }),
      );
      expect(getCalendarReloadKey({ "layout.date": "2026-03-01" })).not.toBe(
        getCalendarReloadKey({ "layout.date": "2026-04-01" }),
      );
    });

    it("keeps the metrics, comparison, all-day state and folded strips out of what decides a reload", () => {
      expect(
        getCalendarReloadKey({
          fold: "select",
          "layout.ad": "c",
          "layout.compare": true,
          "select.metrics": ["SPANS"],
        }),
      ).toBe(getCalendarReloadKey({}));
    });
  });

  describe("event filter fields utilities", () => {
    describe("tag icons and notes", () => {
      const facet = createFacet({
        icon: "globe",
        id: "tag-body",
        name: "Body",
        note: "The bodies an event involves.",
        values: [
          facetValue({
            count: 2,
            depth: 1,
            icon: "moon",
            id: "tag-moon",
            name: "Moon",
            note: "The Moon.",
            path: "Moon",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "tag-sun",
            name: "Sun",
            path: "Sun",
          }),
        ],
      });

      it("describes a root by its own note", () => {
        expect(describeRoot(facet)).toBe("The bodies an event involves.");
      });

      it("gives a tag option its icon and carries its note", () => {
        const [moon, sun] = createTagOptions(
          facet,
          listOfferedValues(facet.values),
        );

        expect(moon?.icon).toBeDefined();
        expect(moon?.data).toStrictEqual({
          alsoUnder: [],
          depth: 0,
          folder: false,
          name: "Moon",
          note: "The Moon.",
        });
        expect(sun?.icon).toBeDefined();
        expect(sun?.data).toStrictEqual({
          alsoUnder: [],
          depth: 0,
          folder: false,
          name: "Sun",
        });
      });
    });

    describe("a tag under two parents", () => {
      const facet = createFacet({
        icon: null,
        id: "body",
        name: "Body",
        note: null,
        values: [
          facetValue({
            alsoUnder: [],
            count: 3,
            depth: 1,
            id: "benefic",
            name: "Benefic",
            path: "Benefic",
          }),
          facetValue({
            alsoUnder: ["Body / Planet"],
            count: 2,
            depth: 2,
            id: "venus",
            name: "Venus",
            path: "Benefic / Venus",
          }),
          facetValue({
            alsoUnder: [],
            count: 5,
            depth: 1,
            id: "planet",
            name: "Planet",
            path: "Planet",
          }),
          facetValue({
            alsoUnder: ["Body / Benefic"],
            count: 2,
            depth: 2,
            id: "venus",
            name: "Venus",
            path: "Planet / Venus",
          }),
          facetValue({
            alsoUnder: [],
            count: 1,
            depth: 2,
            id: "other",
            name: "Venus",
            path: "Planet / Other / Venus",
          }),
        ],
      });

      it("is one option a place, with one value, and says where else it sits", () => {
        const options = createTagOptions(
          facet,
          listOfferedValues(facet.values),
        );

        expect(options.map((option) => option.value)).toStrictEqual([
          "benefic",
          "venus",
          "planet",
          "venus",
          "other",
        ]);
        expect(options[1]?.data).toMatchObject({
          alsoUnder: ["Body / Planet"],
        });
        expect(options[0]?.data).toMatchObject({ alsoUnder: [] });
      });

      it("keeps its plain name, and uses a path only against a different tag of that name", () => {
        const fewer = { ...facet, values: facet.values.slice(0, 4) };
        const labels = createTagOptions(
          fewer,
          listOfferedValues(fewer.values),
        ).map((option) => option.label);

        expect(labels).toStrictEqual(["Benefic", "Venus", "Planet", "Venus"]);
        expect(
          createTagOptions(facet, listOfferedValues(facet.values)).map(
            (option) => option.label,
          ),
        ).toContain("Benefic / Venus");
      });
    });

    describe("tags a menu leaves out", () => {
      const facet = createFacet({
        icon: null,
        id: "zodiac",
        name: "Sign",
        note: null,
        values: [
          facetValue({
            count: 3,
            depth: 1,
            id: "sign",
            isFilterable: false,
            name: "Sign",
            path: "Sign",
          }),
          facetValue({
            count: 2,
            depth: 2,
            id: "aries",
            name: "Aries",
            path: "Sign / Aries",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "empty",
            isFilterable: false,
            name: "Empty",
            path: "Empty",
          }),
          facetValue({
            count: 1,
            depth: 1,
            id: "ingress",
            name: "Ingress",
            path: "Ingress",
          }),
        ],
      });

      it("lists them as folders when a tag beneath is offered, and drops them with none, for the Filter menu", () => {
        const options = createTagOptions(
          facet,
          listOfferedValues(facet.values, "isFilterable"),
        );

        expect(options.map((option) => option.value)).toStrictEqual([
          "sign",
          "aries",
          "ingress",
        ]);
        expect(options[0]?.data).toMatchObject({ folder: true });
        expect(options[1]?.data).toMatchObject({ folder: false });
      });

      it("lists every tag when no menu is named", () => {
        expect(
          createTagOptions(facet, listOfferedValues(facet.values)),
        ).toHaveLength(4);
        expect(listOfferedValues(facet.values)).toHaveLength(4);
      });
    });
  });
});
