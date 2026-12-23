import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../../../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  facet as createFacet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { findFixtureFacets } from "../../../../../../../../../testing/calendar/calendar-facets";
import { FIXTURE_TAGS } from "../../../../../../../../../testing/calendar/calendar-fixture";
import { findFacets } from "../../../../../../../calendar-frame/events-api.utilities";
import {
  createTagOptions,
  listOfferedValues,
} from "../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useEventFilterFields } from "./use-event-filter-fields";

const DERIVED_FIELDS = [
  ["date", "Date"],
  ["weekday", "Weekday"],
  ["hour", "Hour"],
  ["duration-minutes", "Duration (minutes)"],
  ["text", "Text"],
];

// A dimension the fixture does not have, added the way a new export would add
// it: as tags, with no change to the app.
const MOTION_TAGS = [
  ...FIXTURE_TAGS,
  { id: "motion", name: "Motion", parentId: null },
  { id: "motion_direct", name: "Direct", parentId: "motion" },
];

// A root whose tags are named for the numbers they stand for.
const HARMONIC_TAGS = [
  ...FIXTURE_TAGS,
  { id: "aspect-harmonic", name: "Aspect Harmonic", parentId: null },
  {
    id: "aspect-harmonic_harmonic-4",
    name: "Harmonic 4",
    parentId: "aspect-harmonic",
  },
];

// A root named like Temporality, which is a tag root like any other.
const TEMPORALITY_TAGS = MOTION_TAGS.map((tag) => ({
  ...tag,
  name: tag.name.replace("Motion", "Temporality"),
}));

const { createEventFilterFields, describeTagOption } = renderHook(() =>
  useEventFilterFields(),
).result.current;

const client = createTestQueryClient();

describe(useEventFilterFields, () => {
  beforeEach(() => {
    client.clear();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useEventFilterFields());

    expect(result.current).toStrictEqual({
      createEventFilterFields: expect.any(Function),
      describeTagOption: expect.any(Function),
    });
  });

  it("makes one field per tag root, valued with the tags beneath it", async () => {
    const facets = await findFixtureFacets();
    const fields = createEventFilterFields(facets);

    expect(fields.map((field) => [field.id, field.label])).toStrictEqual([
      ["tag:aspect", "Aspect"],
      ["tag:body", "Body"],
      ["tag:element", "Element"],
      ["tag:planetary", "Planetary"],
      ["tag:sign", "Sign"],
      ...DERIVED_FIELDS,
    ]);
    expect(
      fields
        .find((field) => field.id === "tag:aspect")
        ?.options?.map((option) => [option.value, option.label]),
    ).toStrictEqual([
      ["aspect_simple", "Simple"],
      ["aspect_simple_major", "Major"],
      ["aspect_harmonic_harmonic-1_conjunct", "Conjunct"],
      ["aspect_harmonic_harmonic-4_square", "Square"],
    ]);
  });

  it("counts the events each tag matches, its descendants' included", async () => {
    const facets = await findFixtureFacets();
    const typeField = createEventFilterFields(facets).find(
      (field) => field.id === "tag:aspect",
    );

    expect(
      typeField?.options
        ?.filter(
          (option) =>
            option.value === "aspect_simple" ||
            option.value === "aspect_harmonic_harmonic-1_conjunct",
        )
        .map((option) => option.description),
    ).toStrictEqual(["2 events", "1 event"]);
  });

  it("offers exactly is any of and is none of on a tag field", async () => {
    const facets = await findFixtureFacets();
    const [field] = createEventFilterFields(facets);
    const operators =
      typeof field?.operators === "function" ? [] : (field?.operators ?? []);

    expect(operators.map((operator) => operator.value)).toStrictEqual([
      "is_any_of",
      "is_none_of",
    ]);
  });

  it("offers a number field for a root whose tags are named for numbers", async () => {
    const facets = await findFixtureFacets({ tags: HARMONIC_TAGS });
    const field = createEventFilterFields(facets).find(
      (candidate) => candidate.label === "Aspect Harmonic",
    );

    expect(field).toMatchObject({ id: "tag:aspect-harmonic", type: "number" });
    expect(field?.operators).toStrictEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: "equals", value: "eq" }),
        expect.objectContaining({ label: "is greater than", value: "gt" }),
        expect.objectContaining({ label: "is less than", value: "lt" }),
      ]),
    );
  });

  it("offers the hour and the duration in minutes as numbers", async () => {
    const fields = createEventFilterFields(await findFixtureFacets());

    for (const id of ["hour", "duration-minutes"]) {
      expect(fields.find((field) => field.id === id)?.type).toBe("number");
    }
  });

  it("adds a field for a new tag root with no code change", async () => {
    const facets = await findFixtureFacets({ tags: MOTION_TAGS });

    expect(
      createEventFilterFields(facets).find((field) => field.label === "Motion")
        ?.options,
    ).toStrictEqual([
      expect.objectContaining({
        description: "0 events",
        value: "motion_direct",
      }),
    ]);
  });

  it("offers the Temporality tag root as a field, not leaving it to a derived one", async () => {
    const facets = await findFixtureFacets({ tags: TEMPORALITY_TAGS });

    expect(
      createEventFilterFields(facets)
        .filter((field) => field.label === "Temporality")
        .map((field) => field.id),
    ).toStrictEqual(["tag:motion"]);
  });

  it("makes only the derived fields for an empty database", async () => {
    const facets = await findFixtureFacets({ events: [], tags: [] });

    expect(
      createEventFilterFields(facets).map((field) => [field.id, field.label]),
    ).toStrictEqual(DERIVED_FIELDS);
  });

  it("picks the tags with the checkbox editor, each indented by its depth", async () => {
    const fields = createEventFilterFields(await findFixtureFacets());
    const type = fields.find((field) => field.id === "tag:aspect");

    expect(type?.editor).toBe("tag-options");
    expect(
      type?.options?.map((option) => [option.value, option.data]),
    ).toStrictEqual([
      [
        "aspect_simple",
        {
          depth: 0,
          folder: false,
          name: "Simple",
          parents: [],
          path: "simple",
        },
      ],
      [
        "aspect_simple_major",
        {
          depth: 1,
          folder: false,
          name: "Major",
          parents: [],
          path: "simple_major",
        },
      ],
      [
        "aspect_harmonic_harmonic-1_conjunct",
        {
          depth: 2,
          folder: false,
          name: "Conjunct",
          parents: [],
          path: "simple_major_conjunct",
        },
      ],
      [
        "aspect_harmonic_harmonic-4_square",
        {
          depth: 2,
          folder: false,
          name: "Square",
          parents: [],
          path: "simple_major_square",
        },
      ],
    ]);
  });

  it("draws the API labels for two tags of one name, and plain labels as before", () => {
    const [aspect, phase] = createEventFilterFields([
      createFacet({
        id: "aspect",
        name: "Aspect",
        values: [
          facetValue({
            count: 2,
            depth: 1,
            id: "major",
            name: "Major",
            names: ["Major"],
            path: "major",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "major-conjunction",
            name: "Major Conjunction",
            names: ["Major", "Conjunction"],
            path: "major_conjunction",
          }),
        ],
      }),
      createFacet({
        id: "planetary",
        name: "Planetary",
        values: [
          facetValue({
            count: 1,
            depth: 1,
            id: "synodic",
            name: "Synodic",
            names: ["Synodic"],
            path: "synodic",
          }),
          facetValue({
            count: 1,
            depth: 2,
            id: "synodic-conjunction",
            name: "Synodic Conjunction",
            names: ["Synodic", "Conjunction"],
            path: "synodic_conjunction",
          }),
        ],
      }),
    ]);

    expect(aspect?.options?.map((option) => option.label)).toStrictEqual([
      "Major",
      "Major Conjunction",
    ]);
    expect(phase?.options?.map((option) => option.label)).toStrictEqual([
      "Synodic",
      "Synodic Conjunction",
    ]);
  });

  it("counts each tag's events in the window the facets were read for", async () => {
    serveCalendarApi();

    const march = await findFacets(client, ["2026-03-03", "2026-03-05"]);
    const counts = Object.fromEntries(
      march
        .flatMap((facet) => facet.values)
        .map((value) => [value.id, value.count]),
    );

    // The seed's Mars conjunct Venus is on 4 March; the retrograde runs from
    // 26 February to 20 March, so it overlaps too.
    expect(counts["aspect_harmonic_harmonic-1_conjunct"]).toBe(1);
    expect(counts["planetary_direction_retrograde"]).toBe(1);
    expect(counts["aspect_harmonic_harmonic-4_square"]).toBe(0);
    expect(counts["sign_transit_full"]).toBe(0);
  });

  it("describes every field, those of the data's roots and the derived ones", async () => {
    const fields = createEventFilterFields(
      await findFixtureFacets({ tags: MOTION_TAGS }),
    );

    for (const field of fields) {
      expect([field.label, Boolean(field.description)]).toStrictEqual([
        field.label,
        true,
      ]);
    }
  });

  it("names each weekday for its planetary ruler, a derived field's own note", () => {
    const weekday = createEventFilterFields([]).find(
      (field) => field.label === "Weekday",
    );

    expect(
      weekday?.options?.map((option) => [option.label, option.description]),
    ).toStrictEqual([
      ["Sunday", "The Sun's day"],
      ["Monday", "The Moon's day"],
      ["Tuesday", "Mars's day"],
      ["Wednesday", "Mercury's day"],
      ["Thursday", "Jupiter's day"],
      ["Friday", "Venus's day"],
      ["Saturday", "Saturn's day"],
    ]);
  });

  it("describes a root without a note by its name", async () => {
    const fields = createEventFilterFields(
      await findFixtureFacets({ tags: MOTION_TAGS }),
    );
    const describe = (label: string): string | undefined =>
      fields.find((field) => field.label === label)?.description;

    expect(describe("Body")).toBe("The body of the event");
    expect(describe("Element")).toBe("The element of the event");

    // Motion is a root the app knows too; a root it does not know is described
    // from its name.
    const [unknown] = createEventFilterFields([
      createFacet({
        id: "x",
        name: "Zodiacal Thing",
        values: [
          facetValue({
            count: 0,
            depth: 1,
            id: "y",
            name: "Y",
            names: ["Y"],
            path: "y",
          }),
        ],
      }),
    ]);

    expect(unknown?.description).toBe("The zodiacal thing of the event");
  });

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
          names: ["Moon"],
          note: "The Moon.",
          path: "moon",
        }),
        facetValue({
          count: 1,
          depth: 1,
          id: "tag-sun",
          name: "Sun",
          names: ["Sun"],
          path: "sun",
        }),
      ],
    });

    it("says a tag's note before its count of events", () => {
      const [moon, sun] = createTagOptions(listOfferedValues(facet.values)).map(
        (option) => describeTagOption(option),
      );

      expect(moon).toBe("The Moon. · 2 events");
      expect(sun).toBe("1 event");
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
          count: 3,
          depth: 1,
          id: "benefic",
          name: "Benefic",
          names: ["Benefic"],
          parents: [],
          path: "benefic",
        }),
        facetValue({
          count: 2,
          depth: 2,
          id: "venus",
          name: "Venus",
          names: ["Benefic", "Venus"],
          parents: ["Planet"],
          path: "benefic_venus",
        }),
        facetValue({
          count: 5,
          depth: 1,
          id: "planet",
          name: "Planet",
          names: ["Planet"],
          parents: [],
          path: "planet",
        }),
        facetValue({
          count: 2,
          depth: 2,
          id: "venus",
          name: "Venus",
          names: ["Planet", "Venus"],
          parents: ["Benefic"],
          path: "planet_venus",
        }),
        facetValue({
          count: 1,
          depth: 2,
          id: "other",
          name: "Venus",
          names: ["Planet", "Other", "Venus"],
          parents: [],
          path: "planet_other_venus",
        }),
      ],
    });

    it("leads its description with the names of its other parents", () => {
      const options = createTagOptions(listOfferedValues(facet.values));

      expect(describeTagOption(options[1] as never)).toBe(
        "also Planet · 2 events",
      );
      expect(describeTagOption(options[3] as never)).toBe(
        "also Benefic · 2 events",
      );
      expect(describeTagOption(options[0] as never)).toBe("3 events");
    });
  });
});
