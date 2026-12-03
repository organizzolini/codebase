import { getEntityManagerToken } from "@nestjs/typeorm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TagsService } from "../tags/tags.service";

import { SelectingService } from "./selecting.service";

import type { CalendarEventEntity } from "../events/modules/calendar-event/calendar-event.entities";
import type { FacetRow } from "../tags/tags.types";

const query =
  vi.fn<(sql: string, parameters: unknown[]) => Promise<unknown[]>>();
const TAG = "7f1e2d3c-4b5a-4c6d-8e9f-0a1b2c3d4e5f";
const EVENT: CalendarEventEntity = {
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
    { depth: 1, id: "a", name: "Mars", path: "Planet / Mars", slug: "mars" },
    { depth: 1, id: "b", name: "Aries", path: "Sign / Aries", slug: "aries" },
    { depth: 1, id: "c", name: "Mars", path: "Planetary / Mars", slug: "mars" },
  ],
  timezone: "UTC",
};

/** A facets row, the fields a test does not set left at their defaults. */
function row(
  fields: Partial<FacetRow> & Pick<FacetRow, "id" | "name">,
): FacetRow {
  return {
    count: 0,
    depth: 0,
    icon: null,
    is_default_group: true,
    is_filterable: true,
    is_groupable: true,
    is_selectable: true,
    is_sortable: true,
    note: null,
    parent_id: null,
    parent_path: null,
    path_below_root: "",
    rank: 0,
    root_id: fields.id,
    slug: fields.name.toLowerCase(),
    tag_rank: "",
    ...fields,
  };
}

describe(SelectingService, () => {
  let service: SelectingService;

  beforeEach(async () => {
    query.mockReset();
    ({ instance: service } = await buildTestingModule(SelectingService, {
      providers: [
        TagsService,
        { provide: getEntityManagerToken(), useValue: { query } },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SelectingService, {
      providers: [
        TagsService,
        { provide: getEntityManagerToken(), useValue: { query } },
      ],
    });

    expect(instance).toBeInstanceOf(SelectingService);
  });

  it("offers the select facets of the tags the isSelectable flag allows, Element, Modality and Polarity inside Zodiac", () => {
    const facets = service.facets([
      row({ id: "sign", name: "Sign" }),
      row({ id: "hidden", is_selectable: false, name: "Hidden" }),
      ...["Element", "Zodiac", "Polarity"].map((name, index) =>
        row({
          depth: 1,
          id: name.toLowerCase(),
          name,
          parent_id: "sign",
          root_id: "sign",
          tag_rank: `0000${String(index)}:${name}`,
        }),
      ),
    ]);

    expect(facets.map((facet) => facet.tag.name)).toStrictEqual(["Sign"]);
    expect(facets[0]?.operation).toBe("select");
    expect(
      facets[0]?.children[0]?.children.map((child) => child.tag.name),
    ).toStrictEqual(["Element", "Polarity"]);
  });

  describe("sanitize", () => {
    it("selects everything for no selection, reading nothing", async () => {
      expect.hasAssertions();

      await expect(service.sanitize(undefined)).resolves.toStrictEqual({
        columns: null,
        tagPaths: null,
      });
      await expect(service.sanitize(null)).resolves.toStrictEqual({
        columns: null,
        tagPaths: null,
      });
      await expect(service.sanitize({})).resolves.toStrictEqual({
        columns: null,
        tagPaths: null,
      });
      expect(query).not.toHaveBeenCalled();
    });

    it("keeps the columns named, once each", async () => {
      expect.hasAssertions();

      await expect(
        service.sanitize({ columns: ["name", "start", "name"] }),
      ).resolves.toStrictEqual({ columns: ["name", "start"], tagPaths: null });
    });

    it("rejects a column an event lacks", async () => {
      expect.hasAssertions();

      await expect(
        service.sanitize({ columns: ["name", "mood"] }),
      ).rejects.toThrow(/name, start, end, duration/);
    });

    it("selects no tag for an empty list, reading nothing", async () => {
      expect.hasAssertions();

      await expect(service.sanitize({ tags: [] })).resolves.toStrictEqual({
        columns: null,
        tagPaths: [],
      });
      expect(query).not.toHaveBeenCalled();
    });

    it("reads the paths of the selectable tags named, a root by its field id too", async () => {
      expect.hasAssertions();

      query.mockResolvedValueOnce([
        { path: "Planet" },
        { path: "Sign / Aries" },
      ]);

      await expect(
        service.sanitize({ tags: [`tag:${TAG}`, TAG, "not-an-id"] }),
      ).resolves.toStrictEqual({
        columns: null,
        tagPaths: ["Planet", "Sign / Aries"],
      });
      expect(query).toHaveBeenCalledWith(
        expect.stringContaining("is_selectable"),
        [[TAG]],
      );
    });

    it("selects no tag when none named is an id", async () => {
      expect.hasAssertions();

      await expect(
        service.sanitize({ tags: ["not-an-id"] }),
      ).resolves.toStrictEqual({ columns: null, tagPaths: [] });
      expect(query).not.toHaveBeenCalled();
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
