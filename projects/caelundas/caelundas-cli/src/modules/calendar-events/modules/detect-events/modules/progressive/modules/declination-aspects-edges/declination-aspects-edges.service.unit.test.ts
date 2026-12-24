import moment from "moment-timezone";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchService } from "../../../../../../../boundary-search/boundary-search.service";
import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { maximumDate } from "../../../../../../../input/input.constants";
import { DeclinationAspectsService } from "../../../../../../../perfective/modules/aspects/modules/declination-aspects/declination-aspects.service";

import { DeclinationAspectsEdgesService } from "./declination-aspects-edges.service";

const window = {
  end: moment.utc("2026-03-10T23:59:00Z"),
  start: moment.utc("2026-03-10T00:00:00Z"),
};

/**
 * Only the Sun and Moon are ever in orb, in parallel, from the forming minute
 * through any dissolving one.
 */
async function buildEdges(
  forming: moment.Moment,
  dissolving: moment.Moment | undefined,
): Promise<DeclinationAspectsEdgesService> {
  const declinationAspectsService = {
    buildEvent: vi.fn<DeclinationAspectsService["buildEvent"]>(
      ({ aspect, bodies, phase, timestamp }) => ({
        description: `${bodies.join(" ")} ${phase} ${aspect}`,
        end: timestamp,
        start: timestamp,
        summary: phase,
        tags: [],
      }),
    ),
    getDeclinations: vi.fn<DeclinationAspectsService["getDeclinations"]>(
      ({ minute }) => new Map([["sun", minute.valueOf()]]),
    ),
    getOrbMargin: vi.fn<DeclinationAspectsService["getOrbMargin"]>(
      ({ aspect, bodies, declinations }) => {
        const at = declinations.get("sun") ?? 0;
        const margin = Math.min(
          at - forming.valueOf(),
          (dissolving?.valueOf() ?? Number.POSITIVE_INFINITY) - at,
        );

        // A degree a day, so a search leaps as it does over real margins.
        return aspect === "parallel" && bodies.join(",") === "sun,moon"
          ? margin / 86_400_000
          : -1;
      },
    ),
    pairs: [
      ["sun", "moon"],
      ["sun", "mars"],
    ] satisfies DeclinationAspectsService["pairs"],
  };
  const { instance } = await buildTestingModule(
    DeclinationAspectsEdgesService,
    {
      mocks: [EphemerisService],
      providers: [
        BoundarySearchService,
        {
          provide: DeclinationAspectsService,
          useValue: declinationAspectsService,
        },
      ],
    },
  );

  return instance;
}

describe(DeclinationAspectsEdgesService, () => {
  let service: DeclinationAspectsEdgesService;

  const forming = moment.utc("2026-03-07T04:17:00Z");
  const dissolving = moment.utc("2026-03-13T19:42:00Z");

  beforeAll(async () => {
    service = await buildEdges(forming, dissolving);
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      DeclinationAspectsEdgesService,
      {
        mocks: [
          BoundarySearchService,
          DeclinationAspectsService,
          EphemerisService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(DeclinationAspectsEdgesService);
  });

  it("finds the minute an aspect in orb through the window formed and dissolves", () => {
    const events = service.findEdgeEvents(window);

    expect(
      events.map((event) => [event.description, event.start.toISOString()]),
    ).toStrictEqual([
      ["sun moon forming parallel", forming.toISOString()],
      ["sun moon dissolving parallel", dissolving.toISOString()],
    ]);
  });

  it("finds nothing for an aspect that begins and ends inside the window", async () => {
    const inside = await buildEdges(
      moment.utc("2026-03-10T06:00:00Z"),
      moment.utc("2026-03-10T18:00:00Z"),
    );

    expect(inside.findEdgeEvents(window)).toStrictEqual([]);
  });

  it("clips an aspect still in orb at the range's limit", async () => {
    const unbounded = await buildEdges(forming, undefined);

    expect(unbounded.findEdgeEvents(window).at(-1)?.start.toISOString()).toBe(
      moment.utc(maximumDate).endOf("day").startOf("minute").toISOString(),
    );
  });
});
