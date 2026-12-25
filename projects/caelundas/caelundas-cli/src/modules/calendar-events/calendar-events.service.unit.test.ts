import { getRepositoryToken } from "@nestjs/typeorm";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import {
  CaelundasDatabaseService,
  CalendarEvent,
} from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTE_PATHS_PROVIDERS,
  buildAttributePathsService,
} from "../../../testing/support/attribute-paths";

import { CalendarEventsService } from "./calendar-events.service";
import { AttributePathsService } from "./modules/attribute-paths/attribute-paths.service";
import { AttributesService } from "./modules/attributes/attributes.service";

import type { AttributePath } from "./modules/attributes/attributes.types";
import type { CalendarEdge } from "@codebase/caelundas-db";

const attributePaths = buildAttributePathsService();

describe(CalendarEventsService, () => {
  let service: CalendarEventsService;

  const testingModuleOptions = {
    providers: [
      ...ATTRIBUTE_PATHS_PROVIDERS,
      { provide: AttributesService, useValue: {} },
      AttributePathsService,
      { provide: CaelundasDatabaseService, useValue: {} },
      { provide: getRepositoryToken(CalendarEvent), useValue: {} },
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      CalendarEventsService,
      testingModuleOptions,
    );

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      CalendarEventsService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(CalendarEventsService);
  });

  describe("formatCoordinate", () => {
    it("rounds to the six decimals the column stores", () => {
      expect(service.formatCoordinate(39.949_309_4)).toBe("39.949309");
    });

    it("pads a short coordinate to six decimals", () => {
      expect(service.formatCoordinate(-75.5)).toBe("-75.500000");
    });
  });

  describe("tidyText", () => {
    it("trims the ends and collapses runs of whitespace", () => {
      expect(service.tidyText("  ☀️☌🌙   Sun conjunct  Moon ")).toBe(
        "☀️☌🌙 Sun conjunct Moon",
      );
    });

    it("leaves tidy text alone", () => {
      expect(service.tidyText("☀️☌🌙 Sun conjunct Moon")).toBe(
        "☀️☌🌙 Sun conjunct Moon",
      );
    });
  });

  describe("calendarEventKey", () => {
    it("keys a moment and a date at the same instant alike", () => {
      const start = "2026-01-10T00:00:00.000Z";

      expect(
        service.calendarEventKey(
          "Sunrise",
          moment.utc(start),
          moment.utc(start),
        ),
      ).toBe(
        service.calendarEventKey("Sunrise", new Date(start), new Date(start)),
      );
    });

    it("tells a span from a boundary of the same title and start", () => {
      const start = new Date("2026-01-10T00:00:00.000Z");
      const end = new Date("2026-01-12T00:00:00.000Z");

      expect(
        service.calendarEventKey("Mars trine Venus", start, start),
      ).not.toBe(service.calendarEventKey("Mars trine Venus", start, end));
    });
  });

  describe("openEdges", () => {
    const open = (
      start: string,
      end: string,
    ): { end: unknown; start: unknown } => {
      const edges = service.openEdges({
        description: "",
        end: moment.utc(end),
        start: moment.utc(start),
        summary: "Mars trine Venus",
        tags: [],
      });
      const text = (instant: CalendarEdge): number | string =>
        typeof instant === "number" ? instant : instant.toISOString();

      return { end: text(edges.end), start: text(edges.start) };
    };

    it.each([
      ["at the limits", "1900-01-01T00:00:00Z", "2100-12-31T23:59:00Z"],
      ["past the limits", "1899-12-31T14:00:00Z", "2101-01-01T04:59:00Z"],
    ])("opens a span's edges %s", (_name, start, end) => {
      expect(open(start, end)).toStrictEqual({
        end: Infinity,
        start: -Infinity,
      });
    });

    it("keeps the dates of a span a minute inside the limits", () => {
      expect(
        open("1900-01-01T00:01:00Z", "2100-12-31T23:58:00Z"),
      ).toStrictEqual({
        end: "2100-12-31T23:58:00.000Z",
        start: "1900-01-01T00:01:00.000Z",
      });
    });

    it("keeps the minute of an instant at a limit", () => {
      expect(
        open("2100-12-31T23:59:00Z", "2100-12-31T23:59:00Z"),
      ).toStrictEqual({
        end: "2100-12-31T23:59:00.000Z",
        start: "2100-12-31T23:59:00.000Z",
      });
    });
  });

  describe("mapWrittenIds", () => {
    const start = moment.utc("2026-01-10T00:00:00Z");
    const end = moment.utc("2026-01-12T00:00:00Z");
    let sunrise = "";
    let sunset = "";
    let mars = "";

    beforeAll(() => {
      sunrise = service.calendarEventKey("Sunrise", start, start);
      sunset = service.calendarEventKey("Sunset", start, start);
      mars = service.calendarEventKey("Mars trine Venus", start, end);
    });

    it("keys each id by the name, start and end read back with it", () => {
      expect(
        service.mapWrittenIds(
          [
            { end: start, id: "b", name: "Sunset", start },
            { end: start, id: "a", name: "Sunrise", start },
            { end, id: "c", name: "Mars trine Venus", start },
          ],
          new Set([mars, sunrise, sunset]),
        ),
      ).toStrictEqual(
        new Map([
          [mars, "c"],
          [sunrise, "a"],
          [sunset, "b"],
        ]),
      );
    });

    it("leaves out a stored neighbor the batch did not write", () => {
      expect(
        service.mapWrittenIds(
          [
            { end: start, id: "a", name: "Sunrise", start },
            { end: start, id: "b", name: "Sunset", start },
          ],
          new Set([sunrise]),
        ),
      ).toStrictEqual(new Map([[sunrise, "a"]]));
    });
  });

  describe("toAttributeLinks", () => {
    const event = {
      description: "Sunrise description",
      end: moment.utc("2026-01-10T00:00:00Z"),
      start: moment.utc("2026-01-10T00:00:00Z"),
      summary: "Sunrise",
      tags: ["Sun"],
    };
    const planet: AttributePath = ["Body", "Sun"];
    const type: AttributePath = ["Solar Day", "Sunrise"];
    const classified = { event, paths: [planet, type, planet] };
    const attributeIds = new Map([
      [attributePaths.attributePathKey(planet), "sun"],
      [attributePaths.attributePathKey(type), "cycle"],
    ]);

    it("links each event to the node of each of its paths once", () => {
      expect(
        service.toAttributeLinks(
          [["key", classified]],
          new Map([["key", "event"]]),
          attributeIds,
        ),
      ).toStrictEqual([
        { attributeId: "sun", calendarEventId: "event" },
        { attributeId: "cycle", calendarEventId: "event" },
      ]);
    });

    it("throws for a path no node was resolved for", () => {
      expect(() =>
        service.toAttributeLinks(
          [["key", classified]],
          new Map([["key", "event"]]),
          new Map([[attributePaths.attributePathKey(planet), "sun"]]),
        ),
      ).toThrow(/Solar Day > Sunrise/u);
    });

    it("throws for an event no id was read back for", () => {
      expect(() =>
        service.toAttributeLinks(
          [["key", classified]],
          new Map(),
          attributeIds,
        ),
      ).toThrow(/Sunrise/u);
    });
  });
});
