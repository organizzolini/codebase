import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TwilightsBuilderService } from "./twilights-builder.service";

describe(TwilightsBuilderService, () => {
  let service: TwilightsBuilderService;

  const date = moment.utc("2024-03-21T06:00:00.000Z");
  const twilightTags = ["Astronomy", "Astrology", "Twilight", "Sun"];

  beforeAll(async () => {
    const { instance } = await buildTestingModule(TwilightsBuilderService);

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TwilightsBuilderService);

    expect(instance).toBeInstanceOf(TwilightsBuilderService);
  });

  it("builds a boundary at its minute, named in its tags", () => {
    expect(
      service.buildBoundaryEvent(
        { degrees: 6, kind: "dawn", name: "Civil Dawn", symbol: "🌄" },
        date,
      ),
    ).toStrictEqual({
      description: "Civil Dawn",
      end: date,
      start: date,
      summary: "🌄 Civil Dawn",
      tags: [...twilightTags, "Civil Dawn"],
    });
  });

  it("builds a span from its beginning to its ending, tagged by its period", () => {
    const at = (
      start: moment.Moment,
    ): Parameters<TwilightsBuilderService["buildSpanEvent"]>[1] => ({
      description: "",
      end: start,
      start,
      summary: "",
      tags: [],
    });
    const later = date.clone().add(30, "minutes");

    expect(
      service.buildSpanEvent(
        {
          description: "Nautical Twilight (Evening)",
          from: "Civil Dusk",
          symbol: "🌉",
          tag: "Nautical Twilight",
          to: "Nautical Dusk",
        },
        at(date),
        at(later),
      ),
    ).toStrictEqual({
      description: "Nautical Twilight (Evening)",
      end: later,
      start: date,
      summary: "🌉 Nautical Twilight (Evening)",
      tags: [...twilightTags, "Nautical Twilight"],
    });
  });
});
