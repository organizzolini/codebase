import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { MathService } from "../../../../../../../ephemeris/modules/math/math.service";
import { AspectGraphService } from "../../../aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { CompoundPhaseService } from "../../../aspects-utilities/modules/compound-phase/compound-phase.service";
import { ProgressiveCompoundEventService } from "../../../aspects-utilities/modules/progressive-compound-event/progressive-compound-event.service";

import { QuintupleAspectsComposerService } from "./quintuple-aspects-composer.service";

import type { Body } from "../../../../../../../ephemeris/ephemeris.types";

describe(QuintupleAspectsComposerService, () => {
  let service: QuintupleAspectsComposerService;

  const testingModuleOptions = {
    mocks: [CompoundPhaseService, ProgressiveCompoundEventService, MathService],
    providers: [EphemerisConstantsService, AspectGraphService],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      QuintupleAspectsComposerService,
      testingModuleOptions,
    );

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      QuintupleAspectsComposerService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(QuintupleAspectsComposerService);
  });

  it("returns null when pentagram event does not receive five bodies", () => {
    const event = service.buildPentagramEvent(
      ["sun", "moon", "mars", "jupiter"],
      "forming",
      moment.utc("2024-03-21T12:00:00.000Z"),
    );

    expect(event).toBeNull();
  });

  it("names a pentagram the same whatever order its bodies are found in", () => {
    const orders: Body[][] = [
      ["venus", "moon", "jupiter", "sun", "mars"],
      ["mars", "sun", "jupiter", "moon", "venus"],
    ];
    const summaries = orders.map(
      (found) =>
        service.buildPentagramEvent(
          found,
          "forming",
          moment.utc("2024-03-21T12:00:00.000Z"),
        )?.summary,
    );

    expect(summaries).toStrictEqual([
      "⭐♃♂️🌙☀️♀️ Jupiter, Mars, Moon, Sun, Venus pentagram",
      "⭐♃♂️🌙☀️♀️ Jupiter, Mars, Moon, Sun, Venus pentagram",
    ]);
  });

  it("returns null when pentagram path has no starting body", () => {
    const orderedBodies = service.traversePentagramPath(
      new Map(),
      [] as Body[],
    );

    expect(orderedBodies).toBeNull();
  });

  it("returns null when pentagram path cannot find the next step", () => {
    const orderedBodies = service.traversePentagramPath(
      new Map([
        ["moon", new Set<Body>(["sun"])],
        ["sun", new Set<Body>(["moon"])],
      ]),
      ["sun", "moon", "mars", "jupiter", "venus"],
    );

    expect(orderedBodies).toBeNull();
  });

  it("returns null when the pentagram path does not close back to start", () => {
    const orderedBodies = service.traversePentagramPath(
      new Map<Body, Set<Body>>([
        ["jupiter", new Set<Body>(["moon", "venus"])],
        ["mars", new Set<Body>(["moon", "venus"])],
        ["moon", new Set<Body>(["jupiter", "venus"])],
        ["sun", new Set<Body>(["jupiter", "mars"])],
        ["venus", new Set<Body>(["mars", "moon"])],
      ]),
      ["sun", "moon", "mars", "jupiter", "venus"],
    );

    expect(orderedBodies).toBeNull();
  });

  it("returns null when traversal reaches a body without adjacency data", () => {
    const orderedBodies = service.traversePentagramPath(
      new Map<Body, Set<Body>>([
        ["jupiter", new Set<Body>(["moon", "venus"])],
        ["moon", new Set<Body>(["jupiter", "venus"])],
        ["sun", new Set<Body>(["jupiter", "mars"])],
        ["venus", new Set<Body>(["mars", "moon"])],
      ]),
      ["sun", "moon", "mars", "jupiter", "venus"],
    );

    expect(orderedBodies).toBeNull();
  });

  it("returns null when traversal encounters missing adjacency mid-path", () => {
    const orderedBodies = service.traversePentagramPath(
      new Map<Body, Set<Body>>([
        ["jupiter", new Set<Body>(["moon", "venus"])],
        ["sun", new Set<Body>(["jupiter", "mars"])],
        ["venus", new Set<Body>(["mars", "moon"])],
      ]),
      ["sun", "moon", "mars", "jupiter", "venus"],
    );

    expect(orderedBodies).toBeNull();
  });
});
