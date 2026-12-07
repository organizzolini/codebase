import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTags } from "../../../testing/tag-index";
import {
  CalendarEventEntity,
  CalendarEventTagEntity,
} from "../events/events.entities";
import { TagsService } from "../tags/tags.service";

import { EventSelectionEntity } from "./event-selection.entities";
import { SelectingService } from "./selecting.service";

import type { TagSpec } from "../../../testing/tag-index";
import type { TagIndex } from "../tags/tags.types";

const TAG = "7f1e2d3c-4b5a-4c6d-8e9f-0a1b2c3d4e5f";
const HIDDEN = "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d";
const EVENT: CalendarEventEntity = Object.assign(new CalendarEventEntity(), {
  durationMinutes: 60,
  end: "2026-03-01T01:00:00.000Z",
  groups: [],
  id: "event",
  name: "Mars Retrograde",
  note: "",
  start: "2026-03-01T00:00:00.000Z",
  startLocalDay: "2026-03-01",
  startLocalHour: 0,
  tags: [
    Object.assign(new CalendarEventTagEntity(), {
      depth: 1,
      id: "a",
      name: "Mars",
      path: "Planet / Mars",
      slug: "mars",
    }),
    Object.assign(new CalendarEventTagEntity(), {
      depth: 1,
      id: "b",
      name: "Aries",
      path: "Sign / Aries",
      slug: "aries",
    }),
    Object.assign(new CalendarEventTagEntity(), {
      depth: 1,
      id: "c",
      name: "Mars",
      path: "Planetary / Mars",
      slug: "mars",
    }),
  ],
  timezone: "UTC",
});

/** The service over a graph of the given roots. */
async function build(
  roots: readonly TagSpec[],
): Promise<{ index: TagIndex; service: SelectingService; tags: TagsService }> {
  const { index, service: tags } = await createTags(roots);

  return { index, service: new SelectingService(tags), tags };
}

describe(SelectingService, () => {
  let service: SelectingService;
  let index: TagIndex;

  beforeEach(async () => {
    ({ index, service } = await build([
      {
        children: [{ id: TAG, name: "Aries" }],
        id: "75c2f6c2-1111-4c6d-8e9f-0a1b2c3d4e5f",
        name: "Sign",
      },
      {
        flags: { isSelectable: false },
        id: HIDDEN,
        name: "Hidden",
      },
    ]));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SelectingService, {
      providers: [{ provide: TagsService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(SelectingService);
  });

  it("offers the select facets of the tags the isSelectable flag allows, Element, Modality and Polarity inside Zodiac", async () => {
    expect.hasAssertions();

    const built = await build([
      { id: "sign", name: "Sign" },
      { flags: { isSelectable: false }, id: "hidden", name: "Hidden" },
      {
        children: [
          { id: "element", name: "Element", rank: 1 },
          { id: "zodiac", name: "Zodiac", rank: 2 },
          { id: "polarity", name: "Polarity", rank: 3 },
        ],
        id: "astro",
        name: "Astro",
        rank: 1,
      },
    ]);
    const facets = built.service.facets(built.tags.toFacetRows(built.index));
    const astro = facets.find((facet) => facet.tag.name === "Astro");

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual([
      "Astro",
      "Sign",
    ]);
    expect(astro?.operation).toBe("select");
    expect(
      astro?.children[0]?.children.map((child) => child.tag.name),
    ).toStrictEqual(["Element", "Polarity"]);
  });

  describe("sanitize", () => {
    it("selects everything for no selection", () => {
      expect.hasAssertions();

      const everything = { columns: null, tagPaths: null };

      expect(service.sanitize(undefined, index)).toStrictEqual(everything);
      expect(service.sanitize(null, index)).toStrictEqual(everything);
      expect(
        service.sanitize(Object.assign(new EventSelectionEntity(), {}), index),
      ).toStrictEqual(everything);
    });

    it("keeps the columns named, once each", () => {
      expect.hasAssertions();

      expect(
        service.sanitize(
          Object.assign(new EventSelectionEntity(), {
            columns: ["name", "start", "name"],
          }),
          index,
        ),
      ).toStrictEqual({ columns: ["name", "start"], tagPaths: null });
    });

    it("rejects a column an event lacks", () => {
      expect.hasAssertions();

      expect(() =>
        service.sanitize(
          Object.assign(new EventSelectionEntity(), {
            columns: ["name", "mood"],
          }),
          index,
        ),
      ).toThrow(/name, start, end, duration/);
    });

    it("selects no tag for an empty list", () => {
      expect.hasAssertions();

      expect(
        service.sanitize(
          Object.assign(new EventSelectionEntity(), { tags: [] }),
          index,
        ),
      ).toStrictEqual({
        columns: null,
        tagPaths: [],
      });
    });

    it("reads the paths of the selectable tags named, a root by its field id too", () => {
      expect.hasAssertions();

      expect(
        service.sanitize(
          Object.assign(new EventSelectionEntity(), {
            tags: [`tag:${TAG}`, TAG, "not-an-id", HIDDEN],
          }),
          index,
        ),
      ).toStrictEqual({
        columns: null,
        tagPaths: ["Sign / Aries"],
      });
    });

    it("selects no path for a tag id the graph lacks", () => {
      expect.hasAssertions();

      expect(
        service.sanitize(
          Object.assign(new EventSelectionEntity(), {
            tags: ["0199b1a0-0000-7000-8000-0000000000ff"],
          }),
          index,
        ),
      ).toStrictEqual({ columns: null, tagPaths: [] });
    });

    it("selects no tag when none named is an id", () => {
      expect.hasAssertions();

      expect(
        service.sanitize(
          Object.assign(new EventSelectionEntity(), { tags: ["not-an-id"] }),
          index,
        ),
      ).toStrictEqual({
        columns: null,
        tagPaths: [],
      });
    });
  });

  describe("apply", () => {
    it("returns every event whole for no selection", () => {
      expect(
        service.apply([EVENT], { columns: null, tagPaths: null }),
      ).toStrictEqual([EVENT]);
    });

    it("leaves out the name and duration that are not selected", () => {
      const [event] = service.apply([EVENT], {
        columns: ["start", "end"],
        tagPaths: null,
      });

      expect(event).toMatchObject({
        durationMinutes: null,
        end: EVENT.end,
        id: "event",
        name: null,
        start: EVENT.start,
      });
    });

    it("keeps the name and duration that are selected", () => {
      const [event] = service.apply([EVENT], {
        columns: ["name", "duration"],
        tagPaths: null,
      });

      expect(event).toMatchObject({
        durationMinutes: 60,
        name: "Mars Retrograde",
      });
    });

    it("keeps only the tags beneath a selected tag", () => {
      const [event] = service.apply([EVENT], {
        columns: null,
        tagPaths: ["Planet", "Sign"],
      });

      expect(event?.tags.map((tag) => tag.id)).toStrictEqual(["a", "b"]);
    });

    it("keeps no tag when none is selected, and none at the selected tag itself", () => {
      const [none] = service.apply([EVENT], { columns: null, tagPaths: [] });
      const [itself] = service.apply([EVENT], {
        columns: null,
        tagPaths: ["Planet / Mars"],
      });

      expect(none?.tags).toStrictEqual([]);
      expect(itself?.tags).toStrictEqual([]);
    });
  });
});
