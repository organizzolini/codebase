import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createEventRecord,
  OPEN_EDGES,
} from "../../../../../testing/event-record";
import { createTags } from "../../../../../testing/tags/tag-index";
import { TagsService } from "../../../tags/tags.service";

import { SelectionService } from "./selection.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";
import type { TagIndex } from "../../../tags/tags.types";

const TAG = "7f1e2d3c-4b5a-4c6d-8e9f-0a1b2c3d4e5f";
const HIDDEN = "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d";
const TAG_KEY = "sign_aries";
const HIDDEN_KEY = "hidden";
const EVENT = createEventRecord({
  durationMinutes: 60,
  end: Date.parse("2026-03-01T01:00:00.000Z"),
  id: "event",
  name: "Mars Retrograde",
  note: "",
  start: Date.parse("2026-03-01T00:00:00.000Z"),
  startLocalDay: "2026-03-01",
  startLocalHour: 0,
  tags: [
    {
      depth: 1,
      id: "a",
      name: "Mars",
      names: ["Planet", "Mars"],
      path: "planet_mars",
      slug: "mars",
    },
    {
      depth: 1,
      id: "b",
      name: "Aries",
      names: ["Sign", "Aries"],
      path: "sign_aries",
      slug: "aries",
    },
    {
      depth: 1,
      id: "c",
      name: "Mars",
      names: ["Planetary", "Mars"],
      path: "planetary_mars",
      slug: "mars",
    },
  ],
  timezone: "UTC",
});

/** The service over a graph of the given roots. */
async function build(
  roots: readonly TagSpec[],
): Promise<{ index: TagIndex; service: SelectionService; tags: TagsService }> {
  const { index, service: tags } = await createTags(roots);

  return { index, service: new SelectionService(tags), tags };
}

describe(SelectionService, () => {
  let service: SelectionService;
  let index: TagIndex;

  beforeEach(async () => {
    ({ index, service } = await build([
      {
        children: [{ id: TAG, key: TAG_KEY, name: "Aries" }],
        id: "75c2f6c2-1111-4c6d-8e9f-0a1b2c3d4e5f",
        key: "sign",
        name: "Sign",
      },
      {
        flags: { isSelectable: false },
        id: HIDDEN,
        key: HIDDEN_KEY,
        name: "Hidden",
      },
    ]));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SelectionService, {
      providers: [{ provide: TagsService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(SelectionService);
  });

  describe("sanitize", () => {
    it("selects everything for no selection", () => {
      expect.hasAssertions();

      const everything = { columns: null, tagPaths: null };

      expect(service.sanitize(undefined, index)).toStrictEqual(everything);
      expect(service.sanitize(null, index)).toStrictEqual(everything);
      expect(service.sanitize({}, index)).toStrictEqual(everything);
    });

    it("keeps the columns named, once each", () => {
      expect.hasAssertions();

      expect(
        service.sanitize({ columns: ["name", "start", "name"] }, index),
      ).toStrictEqual({
        columns: ["name", "start"],
        tagPaths: null,
      });
    });

    it("rejects a column an event lacks", () => {
      expect.hasAssertions();

      expect(() =>
        service.sanitize({ columns: ["name", "mood"] }, index),
      ).toThrow(/name, start, end, duration/);
    });

    it("selects no tag for an empty list", () => {
      expect.hasAssertions();

      expect(service.sanitize({ tags: [] }, index)).toStrictEqual({
        columns: null,
        tagPaths: [],
      });
    });

    it("reads the paths of the selectable tags named by key, a root by its field id too", () => {
      expect.hasAssertions();

      expect(
        service.sanitize(
          { tags: [`tag:${TAG_KEY}`, TAG_KEY, "not-a-key", TAG] },
          index,
        ),
      ).toStrictEqual({
        columns: null,
        tagPaths: ["sign_aries"],
      });
    });

    it("rejects a tag the isSelectable flag keeps out, naming its key and the flag", () => {
      expect.hasAssertions();

      expect(() => service.sanitize({ tags: [HIDDEN_KEY] }, index)).toThrow(
        /hidden.*isSelectable/u,
      );
      expect(() =>
        service.sanitize({ tags: [`tag:${HIDDEN_KEY}`, TAG_KEY] }, index),
      ).toThrow(/hidden.*isSelectable/u);
    });

    it("selects no path for a tag key the graph lacks or a raw uuid", () => {
      expect.hasAssertions();

      expect(
        service.sanitize({ tags: ["sign_zodiac_nowhere", TAG] }, index),
      ).toStrictEqual({
        columns: null,
        tagPaths: [],
      });
    });

    it("selects no tag when none named is an id", () => {
      expect.hasAssertions();

      expect(service.sanitize({ tags: ["not-an-id"] }, index)).toStrictEqual({
        columns: null,
        tagPaths: [],
      });
    });
  });

  describe("apply", () => {
    it("returns every column and tag for no selection", () => {
      const [event] = service.apply([EVENT], {
        columns: null,
        tagPaths: null,
      });

      expect(event).toStrictEqual({
        durationMinutes: 60,
        end: new Date(EVENT.end),
        id: "event",
        name: "Mars Retrograde",
        note: "",
        start: new Date(EVENT.start),
        startLocalDay: "2026-03-01",
        startLocalHour: 0,
        tags: EVENT.tags,
        timezone: EVENT.timezone,
      });
    });

    it("answers null for an open edge and what it leaves unknown", () => {
      const [event] = service.apply(
        [createEventRecord({ ...OPEN_EDGES, id: "open" })],
        { columns: null, tagPaths: null },
      );

      expect(event).toMatchObject({
        durationMinutes: null,
        end: null,
        start: null,
        startLocalDay: null,
        startLocalHour: null,
      });
    });

    it("leaves out the name and duration that are not selected", () => {
      const [event] = service.apply([EVENT], {
        columns: ["start", "end"],
        tagPaths: null,
      });

      expect(event).toMatchObject({
        durationMinutes: null,
        end: new Date(EVENT.end),
        id: "event",
        name: null,
        start: new Date(EVENT.start),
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
        tagPaths: ["planet", "sign"],
      });

      expect(event?.tags.map((tag) => tag.id)).toStrictEqual(["a", "b"]);
    });

    it("keeps no tag when none is selected, and none at the selected tag itself", () => {
      const [none] = service.apply([EVENT], { columns: null, tagPaths: [] });
      const [itself] = service.apply([EVENT], {
        columns: null,
        tagPaths: ["planet_mars"],
      });

      expect(none?.tags).toStrictEqual([]);
      expect(itself?.tags).toStrictEqual([]);
    });
  });
});
