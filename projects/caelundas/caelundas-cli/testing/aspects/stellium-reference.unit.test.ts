import fs from "node:fs";
import path from "node:path";

import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../src/modules/ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import {
  aspectBodies,
  orbByAspect,
} from "../../src/modules/perfective/modules/aspects/aspects.constants";
import { AspectGraphService } from "../../src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/aspect-graph/aspect-graph.service";
import { ProgressiveCompoundEventService } from "../../src/modules/perfective/modules/aspects/modules/aspects-utilities/modules/progressive-compound-event/progressive-compound-event.service";
import { StelliumService } from "../../src/modules/perfective/modules/aspects/modules/composite-aspects/modules/stellium/stellium.service";
import { ProgressiveUtilitiesService } from "../../src/modules/progressive-utilities/progressive-utilities.service";
import {
  REFERENCE_LONGITUDES_DIRECTORY,
  stelliumLongitudeFixtureSchema,
} from "../reference/reference-longitudes.constants";

import type { DetectedCalendarEvent } from "../../src/modules/calendar-events/calendar-events.types";
import type { AspectBodies } from "../../src/modules/perfective/modules/aspects/aspects.types";
import type { z } from "zod";

/** A body the stellium step considers. */
type AspectBody = (typeof aspectBodies)[number];

/** Expected boundary (no `end`) or span, as a subscriber sees. */
type ReferenceStelliumEvent = StelliumLongitudeFixture["boundaries"][number];

type StelliumLongitudeFixture = z.infer<typeof stelliumLongitudeFixtureSchema>;

const MILLISECONDS_PER_MINUTE = 60_000;

/** Reads detected events the way the fixture writes them. */
function asReference(
  events: DetectedCalendarEvent[],
): ReferenceStelliumEvent[] {
  return sortReference(
    events.map((event) => ({
      ...(event.end.isSame(event.start) ? {} : { end: isoMinute(event.end) }),
      start: isoMinute(event.start),
      summary: event.summary,
    })),
  );
}

/** The boundary minutes: every listed minute with a listed minute either side. */
function boundaryMinutes(fixture: StelliumLongitudeFixture): moment.Moment[] {
  const listed = new Set(
    Object.keys(fixture.longitudesByMinute).map((minute) =>
      moment.utc(minute).valueOf(),
    ),
  );
  return [...listed]
    .filter(
      (time) =>
        listed.has(time - MILLISECONDS_PER_MINUTE) &&
        listed.has(time + MILLISECONDS_PER_MINUTE),
    )
    .toSorted((first, second) => first - second)
    .map((time) => moment.utc(time));
}

/** Formats a minute the way the fixture keys and reference times are written. */
function isoMinute(minute: moment.Moment): string {
  return minute.toISOString().replace(".000Z", "Z");
}

/** Reads one committed Horizons longitude fixture by name. */
function loadStelliumFixture(name: string): StelliumLongitudeFixture {
  const file = path.join(REFERENCE_LONGITUDES_DIRECTORY, `${name}.json`);
  return stelliumLongitudeFixtureSchema.parse(
    JSON.parse(fs.readFileSync(file, "utf8")),
  );
}

/**
 * Conjunctions in the registry at `minute`: pairs in orb then and a minute later, since legs leave on their last minute in orb.
 */
function registryAt(
  fixture: StelliumLongitudeFixture,
  minute: moment.Moment,
): AspectBodies[] {
  const now = fixture.longitudesByMinute[isoMinute(minute)];
  const next =
    fixture.longitudesByMinute[isoMinute(minute.clone().add(1, "minute"))];
  if (!now || !next) throw new Error(`No longitudes around ${minute.format()}`);
  const bodies = aspectBodies.filter((body) => now[body] !== undefined);
  const withinOrb = (first: AspectBody, second: AspectBody): boolean =>
    [now, next].every(
      (longitudes) =>
        separation(
          longitudes[first] ?? Number.NaN,
          longitudes[second] ?? Number.NaN,
        ) <= orbByAspect.conjunct,
    );

  return bodies.flatMap((first, index) =>
    bodies
      .slice(index + 1)
      .filter((second) => withinOrb(first, second))
      .map((second): AspectBodies => ({
        aspect: "conjunct",
        bodies: [first, second],
      })),
  );
}

/** Angular distance between two ecliptic longitudes, from 0° to 180°. */
function separation(first: number, second: number): number {
  const difference = Math.abs(first - second) % 360;
  return difference > 180 ? 360 - difference : difference;
}

/** Orders reference events by start, then title, so two lists compare as sets. */
function sortReference(
  events: ReferenceStelliumEvent[],
): ReferenceStelliumEvent[] {
  return events.toSorted(
    (first, second) =>
      first.start.localeCompare(second.start) ||
      first.summary.localeCompare(second.summary),
  );
}

describe("stelliums against JPL Horizons positions", () => {
  let service: StelliumService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(StelliumService, {
      providers: [
        EphemerisConstantsService,
        AspectGraphService,
        ProgressiveCompoundEventService,
        ProgressiveUtilitiesService,
      ],
    });
    service = instance;
  });

  /** Runs the stellium step at every boundary minute the fixture lists. */
  function detectBoundaries(
    fixture: StelliumLongitudeFixture,
  ): DetectedCalendarEvent[] {
    return boundaryMinutes(fixture).flatMap((minute) =>
      service.detect({
        currentAspectBodies: registryAt(fixture, minute),
        minute,
        previousAspectBodies: registryAt(
          fixture,
          minute.clone().subtract(1, "minute"),
        ),
      }),
    );
  }

  describe.each([
    "horizons-stellium-2025-12-19",
    "horizons-stellium-2026-01-15",
  ])("%s", (name) => {
    const fixture = loadStelliumFixture(name);

    it("reports every stellium boundary the positions imply", () => {
      expect(asReference(detectBoundaries(fixture))).toStrictEqual(
        sortReference(fixture.boundaries),
      );
    });

    it("spans each stellium from its forming to its dissolving", () => {
      expect(
        asReference(service.detectProgressive(detectBoundaries(fixture))),
      ).toStrictEqual(sortReference(fixture.spans));
    });
  });
});
