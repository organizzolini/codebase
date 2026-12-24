import moment from "moment-timezone";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { ProgressiveCompoundEventService } from "../../../aspects-utilities/modules/progressive-compound-event/progressive-compound-event.service";

import { SextupleAspectsComposerService } from "./sextuple-aspects-composer.service";

import type { Body } from "../../../../../../../ephemeris/ephemeris.types";

describe(SextupleAspectsComposerService, () => {
  let service: SextupleAspectsComposerService;

  const testingModuleOptions = {
    providers: [
      EphemerisConstantsService,
      AspectGraphService,
      ProgressiveCompoundEventService,
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      SextupleAspectsComposerService,
      testingModuleOptions,
    );

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SextupleAspectsComposerService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(SextupleAspectsComposerService);
  });

  it("names a hexagram the same whatever order its bodies are found in", () => {
    const orders: Body[][] = [
      ["neptune", "pluto", "mars", "sun", "lunar apogee", "moon"],
      ["mars", "sun", "lunar apogee", "moon", "neptune", "pluto"],
    ];
    const summaries = orders.map(
      (found) =>
        service.buildHexagramEvent(
          found,
          "forming",
          moment.utc("2024-07-16T12:00:00.000Z"),
        )?.summary,
    );

    expect(summaries).toStrictEqual([
      "🔯♂️🌙♆♇☀️🌚 Lunar Apogee, Mars, Moon, Neptune, Pluto, Sun hexagram",
      "🔯♂️🌙♆♇☀️🌚 Lunar Apogee, Mars, Moon, Neptune, Pluto, Sun hexagram",
    ]);
  });

  it("returns false for hexagon sextiles when a sparse arrangement has missing bodies", () => {
    const sparseArrangement = [
      "sun",
      "moon",
      "mars",
      undefined,
      "venus",
      "jupiter",
    ] as unknown as Body[];

    const result = service.checkHexagonSextiles(sparseArrangement, new Map());

    expect(result).toBe(false);
  });

  it("returns null when a generated arrangement omits a body", () => {
    const result = service.tryArrangementForPair({
      index: 0,
      index_: 0,
      index__: 1,
      l: 1,
      sextileConnections: new Map(),
      trine1: ["sun", "moon"] as unknown as Body[],
      trine2: ["mars", "venus", "jupiter"],
    });

    expect(result).toBeNull();
  });

  it("returns false when next body is missing in a six-body arrangement", () => {
    const arrangementWithMissingNext = [
      "sun",
      "moon",
      "mars",
      "venus",
      "jupiter",
      undefined,
    ] as unknown as Body[];

    const result = service.checkHexagonSextiles(
      arrangementWithMissingNext,
      new Map(),
    );

    expect(result).toBe(false);
  });

  it("returns null when index resolution cannot determine remaining positions", () => {
    const findSpy = vi
      .spyOn(Array.prototype, "find")
      .mockReturnValueOnce(undefined);

    const result = service.tryArrangementForPair({
      index: 0,
      index_: 1,
      index__: 2,
      l: 0,
      sextileConnections: new Map(),
      trine1: ["sun", "moon", "mars"],
      trine2: ["venus", "jupiter", "saturn"],
    });

    expect(result).toBeNull();

    findSpy.mockRestore();
  });
});
