import { Test } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
import { SiderealTime } from "astronomy-engine";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { z } from "zod";

import { Attribute, CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { NoDatabaseModule } from "../testing/no-database/no-database.module";

import { CaelundasApiModule } from "./caelundas-api.module";

import type { INestApplication } from "@nestjs/common";
import type { Server } from "node:http";

const pointSchema = z.tuple([z.number(), z.number()]);

const responseSchema = z.object({
  data: z.object({
    skyfield: z.object({
      sky: z.object({
        activeSeasonArc: z.object({ color: z.string() }).nullable(),
        ecliptic: z.array(pointSchema),
        localSiderealDegrees: z.number(),
        signLabels: z.array(z.object({ point: pointSchema, sign: z.string() })),
        signPortionLabels: z.array(
          z.object({ point: pointSchema, portion: z.string() }),
        ),
        wheelDivisions: z.array(
          z.object({
            labelPoint: pointSchema,
            points: z.array(pointSchema),
            slug: z.string(),
          }),
        ),
      }),
    }),
  }),
});

const errorResponseSchema = z.object({
  errors: z.array(z.object({ message: z.string() })).min(1),
});

const SELECTION =
  "sky { activeSeasonArc { color } ecliptic localSiderealDegrees signLabels { sign point } signPortionLabels { portion point } wheelDivisions { slug points labelPoint } }";

/**
 * The angle a sky starts at for a moment and longitude: apparent sidereal
 * time at Greenwich plus the longitude, from the engine directly.
 */
function expectedStartDegrees(time: Date, longitudeDegrees: number): number {
  return (((SiderealTime(time) * 15 + longitudeDegrees) % 360) + 360) % 360;
}

describe("caelundas api skyfield end-to-end suite", () => {
  let application: INestApplication<Server>;
  let url: string;

  /** Sends one skyfield query with the given input literal. */
  async function query(input: string): Promise<Response> {
    return fetch(url, {
      body: JSON.stringify({
        query: `{ skyfield(input: { ${input} }) { ${SELECTION} } }`,
      }),
      headers: {
        "accept-encoding": "gzip",
        "content-type": "application/json",
      },
      method: "POST",
    });
  }

  /** Asks for the sky and returns it. */
  async function skyOf(
    input: string,
  ): Promise<z.infer<typeof responseSchema>["data"]["skyfield"]["sky"]> {
    const response = await query(input);

    return responseSchema.parse(await response.json()).data.skyfield.sky;
  }

  beforeAll(async () => {
    // The skyfield reads no row, so the root module boots without Postgres.
    const module = await Test.createTestingModule({
      imports: [CaelundasApiModule],
    })
      .overrideModule(CaelundasDatabaseModule)
      .useModule(NoDatabaseModule)
      .overrideProvider(getRepositoryToken(Attribute))
      .useValue({ manager: {} })
      .compile();

    application = module.createNestApplication<INestApplication<Server>>();
    await application.listen(0);
    url = `${await application.getUrl()}/graphql`;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  afterAll(async () => {
    await application.close();
  });

  it("answers the queries sent together each in its own place", async () => {
    expect.hasAssertions();

    const response = await fetch(url, {
      body: JSON.stringify([{ query: "{ health }" }, { query: "{ none }" }]),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    await expect(response.json()).resolves.toMatchObject([
      { data: { health: true } },
      { errors: [{}] },
    ]);
  });

  it("serves the sky as equatorial data", async () => {
    expect.hasAssertions();

    const sky = await skyOf('signs: ["all"], wheel: ["all"]');

    expect(sky.activeSeasonArc).toBeNull();
    expect(sky.ecliptic.length).toBeGreaterThan(360);
    expect(sky.signLabels).toHaveLength(24);
    expect(sky.wheelDivisions).toHaveLength(8);
  });

  it("places the glyph of a portion named with a hyphen in each sign", async () => {
    expect.hasAssertions();

    const sky = await skyOf('signs: ["all", "first-decan"]');

    expect(sky.signPortionLabels).toHaveLength(12);
    expect(sky.signPortionLabels[0]?.portion).toBe("first_decan");
  });

  it("starts the sky at the sidereal angle of the minute and longitude asked", async () => {
    expect.hasAssertions();

    const time = new Date("2026-03-20T04:30:00Z");
    const west = await skyOf('time: "2026-03-20T04:30:58Z"');
    const east = await skyOf(
      'time: "2026-03-20T04:30:00Z", longitudeDegrees: 16',
    );

    expect(west.localSiderealDegrees).toBeCloseTo(
      expectedStartDegrees(time, -74),
      6,
    );
    expect(east.localSiderealDegrees).toBeCloseTo(
      expectedStartDegrees(time, 16),
      6,
    );
  });

  it("starts the sky at the sidereal angle of now when no time is given", async () => {
    expect.hasAssertions();

    const now = new Date("2026-06-15T12:00:00Z");

    // Only the date is faked: the server's real timers must keep running.
    vi.useFakeTimers({ now, toFake: ["Date"] });

    const sky = await skyOf("");

    expect(sky.localSiderealDegrees).toBeCloseTo(
      expectedStartDegrees(now, -74),
      6,
    );
  });

  it("rejects a longitude off the globe", async () => {
    expect.hasAssertions();

    const response = await query("longitudeDegrees: 1000");
    const { errors } = errorResponseSchema.parse(await response.json());

    expect(errors[0]?.message).toContain("longitudeDegrees");
  });

  it("compresses a response to a client that accepts it", async () => {
    expect.hasAssertions();

    const response = await query("");

    expect(response.headers.get("content-encoding")).toBe("gzip");
  });
});
