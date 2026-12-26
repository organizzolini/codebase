import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributes } from "../../../../../testing/attributes/attribute-index";
import { AttributesService } from "../../../attributes/attributes.service";

import { SelectionService } from "./selection.service";

import type { AttributeSpec } from "../../../../../testing/attributes/attribute-index";
import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { CalendarEventEntity } from "../../events.entities";
import type { GraphQLData } from "@codebase/interface";

const ATTRIBUTE = "7f1e2d3c-4b5a-4c6d-8e9f-0a1b2c3d4e5f";
const HIDDEN = "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d";
const ATTRIBUTE_KEY = "sign_aries";
const HIDDEN_KEY = "hidden";
const EVENT: GraphQLData<CalendarEventEntity> = {
  attributes: [
    {
      depth: 1,
      id: "a",
      name: "Mars",
      names: ["Body", "Mars"],
      path: "body_mars",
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
      names: ["Focal Body", "Mars Focal"],
      path: "focal-body_mars-focal",
      slug: "mars",
    },
  ],
  durationMinutes: 60,
  end: "2026-03-01T01:00:00.000Z",
  id: "event",
  name: "Mars Retrograde",
  note: "",
  start: "2026-03-01T00:00:00.000Z",
  startLocalDay: "2026-03-01",
  startLocalHour: 0,
  timezone: "UTC",
};

/** The service over a graph of the given roots. */
async function build(roots: readonly AttributeSpec[]): Promise<{
  attributes: AttributesService;
  index: AttributeIndex;
  service: SelectionService;
}> {
  const { index, service: attributes } = await createAttributes(roots);

  return { attributes, index, service: new SelectionService(attributes) };
}

describe(SelectionService, () => {
  let service: SelectionService;
  let index: AttributeIndex;

  beforeEach(async () => {
    ({ index, service } = await build([
      {
        children: [{ id: ATTRIBUTE, key: ATTRIBUTE_KEY, name: "Aries" }],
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
      providers: [{ provide: AttributesService, useValue: {} }],
    });

    expect(instance).toBeInstanceOf(SelectionService);
  });

  describe("sanitize", () => {
    it("selects everything for no selection", () => {
      expect.hasAssertions();

      const everything = { attributePaths: null, columns: null };

      expect(service.sanitize(undefined, index)).toStrictEqual(everything);
      expect(service.sanitize(null, index)).toStrictEqual(everything);
      expect(service.sanitize({}, index)).toStrictEqual(everything);
    });

    it("keeps the columns named, once each", () => {
      expect.hasAssertions();

      expect(
        service.sanitize({ columns: ["name", "start", "name"] }, index),
      ).toStrictEqual({
        attributePaths: null,
        columns: ["name", "start"],
      });
    });

    it("rejects a column an event lacks", () => {
      expect.hasAssertions();

      expect(() =>
        service.sanitize({ columns: ["name", "mood"] }, index),
      ).toThrow(/name, start, end, duration/);
    });

    it("selects no attribute for an empty list", () => {
      expect.hasAssertions();

      expect(service.sanitize({ attributes: [] }, index)).toStrictEqual({
        attributePaths: [],
        columns: null,
      });
    });

    it("reads the paths of the selectable attributes named by key, a root by its field id too", () => {
      expect.hasAssertions();

      expect(
        service.sanitize(
          {
            attributes: [
              `attribute:${ATTRIBUTE_KEY}`,
              ATTRIBUTE_KEY,
              "not-a-key",
              ATTRIBUTE,
            ],
          },
          index,
        ),
      ).toStrictEqual({
        attributePaths: ["sign_aries"],
        columns: null,
      });
    });

    it("rejects an attribute the isSelectable flag keeps out, naming its key and the flag", () => {
      expect.hasAssertions();

      expect(() =>
        service.sanitize({ attributes: [HIDDEN_KEY] }, index),
      ).toThrow(/hidden.*isSelectable/u);
      expect(() =>
        service.sanitize(
          { attributes: [`attribute:${HIDDEN_KEY}`, ATTRIBUTE_KEY] },
          index,
        ),
      ).toThrow(/hidden.*isSelectable/u);
    });

    it("selects no path for an attribute key the graph lacks or a raw uuid", () => {
      expect.hasAssertions();

      expect(
        service.sanitize({ attributes: ["sign_nowhere", ATTRIBUTE] }, index),
      ).toStrictEqual({
        attributePaths: [],
        columns: null,
      });
    });

    it("selects no attribute when none named is an id", () => {
      expect.hasAssertions();

      expect(
        service.sanitize({ attributes: ["not-an-id"] }, index),
      ).toStrictEqual({
        attributePaths: [],
        columns: null,
      });
    });
  });

  describe("apply", () => {
    it("returns every event whole for no selection", () => {
      expect(
        service.apply([EVENT], { attributePaths: null, columns: null }),
      ).toStrictEqual([EVENT]);
    });

    it("leaves out the name and duration that are not selected", () => {
      const [event] = service.apply([EVENT], {
        attributePaths: null,
        columns: ["start", "end"],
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
        attributePaths: null,
        columns: ["name", "duration"],
      });

      expect(event).toMatchObject({
        durationMinutes: 60,
        name: "Mars Retrograde",
      });
    });

    it("keeps only the attributes beneath a selected attribute", () => {
      const [event] = service.apply([EVENT], {
        attributePaths: ["body", "sign"],
        columns: null,
      });

      expect(event?.attributes.map((attribute) => attribute.id)).toStrictEqual([
        "a",
        "b",
      ]);
    });

    it("keeps no attribute when none is selected, and none at the selected attribute itself", () => {
      const [none] = service.apply([EVENT], {
        attributePaths: [],
        columns: null,
      });
      const [itself] = service.apply([EVENT], {
        attributePaths: ["body_mars"],
        columns: null,
      });

      expect(none?.attributes).toStrictEqual([]);
      expect(itself?.attributes).toStrictEqual([]);
    });
  });
});
