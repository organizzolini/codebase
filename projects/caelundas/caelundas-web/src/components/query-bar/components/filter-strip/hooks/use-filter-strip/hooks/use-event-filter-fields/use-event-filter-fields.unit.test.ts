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

// A field named like Temporality, which is a tag field like any other.
const TEMPORALITY_TAGS = MOTION_TAGS.map((tag) => ({
  ...tag,
  name: tag.name.replace("Motion", "Temporality"),
}));

const TAG_FIELDS = [
  ["tag:event-type", "Event Type"],
  ["tag:body", "Body"],
  ["tag:body-type", "Body Type"],
  ["tag:body-polarity", "Body Polarity"],
  ["tag:sign", "Sign"],
  ["tag:element", "Element"],
  ["tag:sign-portion", "Sign Portion"],
  ["tag:simple-aspect", "Simple Aspect"],
  ["tag:direction", "Direction"],
];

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

  it("makes one field per tag field, valued with its values, then the derived ones", async () => {
    const fields = createEventFilterFields(await findFixtureFacets());

    expect(fields.map((field) => [field.id, field.label])).toStrictEqual([
      ...TAG_FIELDS,
      ...DERIVED_FIELDS,
    ]);

    const body = fields.find((field) => field.id === "tag:body");

    expect(body?.section).toBe("Body");
    expect(
      body?.options?.map((option) => [option.value, option.label]),
    ).toStrictEqual([
      ["body_sun", "Sun"],
      ["body_mercury", "Mercury"],
      ["body_venus", "Venus"],
      ["body_mars", "Mars"],
      ["body_saturn", "Saturn"],
    ]);
  });

  it("names the field's own key, so a rule for the whole field reads as the field", async () => {
    const fields = createEventFilterFields(await findFixtureFacets());
    const names = fields.find((field) => field.id === "tag:body")?.valueNames;

    expect(names?.get("body")).toBe("Body");
    expect(names?.get("body_mars")).toBe("Mars");
  });

  it("counts the events each value matches", async () => {
    const fields = createEventFilterFields(await findFixtureFacets());
    const counts = (id: string): (string | undefined)[] | undefined =>
      fields
        .find((field) => field.id === id)
        ?.options?.map((option) => option.description);

    expect(counts("tag:simple-aspect")).toStrictEqual(["1 event", "1 event"]);
    expect(counts("tag:sign")).toStrictEqual(["2 events", "1 event"]);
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

  it("offers the hour and the duration in minutes as numbers", async () => {
    const fields = createEventFilterFields(await findFixtureFacets());

    for (const id of ["hour", "duration-minutes"]) {
      expect(fields.find((field) => field.id === id)?.type).toBe("number");
    }
  });

  it("adds a field for a new tag field with no code change", async () => {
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

  it("offers a Temporality tag field as a field, not leaving it to a derived one", async () => {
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

  it("picks the values with the checkbox editor, each naming its list section", async () => {
    const fields = createEventFilterFields(await findFixtureFacets());
    const body = fields.find((field) => field.id === "tag:body");

    expect(body?.editor).toBe("tag-options");
    expect(
      body?.options?.slice(0, 2).map((option) => option.data),
    ).toStrictEqual([
      { name: "Sun", section: "Luminaries" },
      { name: "Mercury", section: "Planets" },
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
    expect(counts["simple-aspect_conjunct"]).toBe(1);
    expect(counts["direction_retrograde"]).toBe(1);
    expect(counts["simple-aspect_square"]).toBe(0);
    expect(counts["sign-portion_whole"]).toBe(0);
  });

  it("describes every field, those of the data's own and the derived ones", async () => {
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

  it("describes a field without a note by its name", async () => {
    const fields = createEventFilterFields(
      await findFixtureFacets({ tags: MOTION_TAGS }),
    );
    const describe = (label: string): string | undefined =>
      fields.find((field) => field.label === label)?.description;

    expect(describe("Body")).toBe("The body of the event");
    expect(describe("Element")).toBe("The element of the event");

    // Motion is a field the app does not know; a field it does not know is described
    // from its name.
    const [unknown] = createEventFilterFields([
      createFacet({
        id: "x",
        name: "Zodiacal Thing",
        values: [
          facetValue({
            count: 0,
            id: "y",
            name: "Y",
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
          icon: "moon",
          id: "tag-moon",
          name: "Moon",
          note: "The Moon.",
        }),
        facetValue({
          count: 1,
          id: "tag-sun",
          name: "Sun",
        }),
      ],
    });

    it("says a tag's note before its count of events", () => {
      const [moon, sun] = createTagOptions(
        facet,
        listOfferedValues(facet.values),
      ).map((option) => describeTagOption(option));

      expect(moon).toBe("The Moon. · 2 events");
      expect(sun).toBe("1 event");
    });
  });
});
