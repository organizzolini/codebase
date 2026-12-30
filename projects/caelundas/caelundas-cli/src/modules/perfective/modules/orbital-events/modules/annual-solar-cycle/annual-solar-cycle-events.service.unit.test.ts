import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AnnualSolarCycleEventsService } from "./annual-solar-cycle-events.service";

const solarTags = [
  "Astronomy",
  "Astrology",
  "Annual Solar Cycle",
  "Solar",
  "Sun",
];

/** Each point of the year with its symbol and the Sun's longitude at it. */
const POINTS = [
  ["Vernal Equinox", "🌸", 0],
  ["First Hexadecan", "🌳", 22.5],
  ["Beltane", "🌼", 45],
  ["Third Hexadecan", "🌻", 67.5],
  ["Summer Solstice", "🌞", 90],
  ["Fifth Hexadecan", "⛱️", 112.5],
  ["Lammas", "🌾", 135],
  ["Seventh Hexadecan", "🎑", 157.5],
  ["Autumnal Equinox", "🍂", 180],
  ["Ninth Hexadecan", "🍁", 202.5],
  ["Samhain", "🎃", 225],
  ["Eleventh Hexadecan", "🧤", 247.5],
  ["Winter Solstice", "☃️", 270],
  ["Thirteenth Hexadecan", "❄️", 292.5],
  ["Imbolc", "🐑", 315],
  ["Fifteenth Hexadecan", "🌨️", 337.5],
] as const;

describe(AnnualSolarCycleEventsService, () => {
  let service: AnnualSolarCycleEventsService;

  const date = moment.utc("2024-03-20T03:06:00.000Z");

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      AnnualSolarCycleEventsService,
    );
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AnnualSolarCycleEventsService,
    );

    expect(instance).toBeInstanceOf(AnnualSolarCycleEventsService);
  });

  describe("getPointEvents", () => {
    it.each(POINTS)(
      "builds %s, %s, as the Sun reaches %d degrees",
      (name, symbol, longitude) => {
        expect(
          service.getPointEvents(
            {
              currentLongitude: longitude,
              previousLongitude: (longitude + 359.9) % 360,
            },
            date,
          ),
        ).toStrictEqual([
          {
            description: name,
            end: date,
            start: date,
            summary: `${symbol} ${name}`,
            tags: [...solarTags, name],
          },
        ]);
      },
    );

    it.each(POINTS)(
      "leaves out %s, %s, on either side of %d degrees",
      (_name, _symbol, longitude) => {
        for (const [previousLongitude, currentLongitude] of [
          [(longitude + 358) % 360, (longitude + 359) % 360],
          [longitude, longitude + 1],
        ] as const) {
          expect(
            service.getPointEvents(
              { currentLongitude, previousLongitude },
              date,
            ),
          ).toStrictEqual([]);
        }
      },
    );

    it("reports points crossed in one step in the order of the year", () => {
      expect(
        service
          .getPointEvents({ currentLongitude: 359, previousLongitude: 1 }, date)
          .map((event) => event.description),
      ).toStrictEqual(POINTS.slice(1).map(([name]) => name));
    });
  });

  describe("apsides", () => {
    it("builds the aphelion", () => {
      expect(service.buildAphelionEvent(date)).toStrictEqual({
        description: "Solar Aphelion",
        end: date,
        start: date,
        summary: "☀️❄️ Solar Aphelion",
        tags: [...solarTags, "Aphelion"],
      });
    });

    it("builds the perihelion", () => {
      expect(service.buildPerihelionEvent(date)).toStrictEqual({
        description: "Solar Perihelion",
        end: date,
        start: date,
        summary: "☀️🔥 Solar Perihelion",
        tags: [...solarTags, "Perihelion"],
      });
    });
  });
});
