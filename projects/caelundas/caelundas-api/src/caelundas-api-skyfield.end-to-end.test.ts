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

import { CaelundasDatabaseModule, Tag } from "@codebase/caelundas-db";

import { NoDatabaseModule } from "../testing/no-database/no-database.module";

import { CaelundasApiModule } from "./caelundas-api.module";

import type { INestApplication } from "@nestjs/common";
import type { Server } from "node:http";

const skyfieldResponseSchema = z.object({
  data: z.object({ skyfield: z.object({ svg: z.string() }) }),
});

const measurementsResponseSchema = z.object({
  data: z.object({
    skyfield: z.object({
      measurements: z.object({
        fieldOfViewClamped: z.boolean(),
        periodSeconds: z.number(),
        starsDrawn: z.number(),
        starsInCatalog: z.number(),
        svgLength: z.number(),
      }),
    }),
  }),
});

const pointSchema = z.tuple([z.number(), z.number()]);

const skyResponseSchema = z.object({
  data: z.object({
    skyfield: z.object({
      sky: z.object({
        activeSeasonArc: z.object({ slug: z.string() }).nullable(),
        ecliptic: z.array(pointSchema),
        localSiderealDegrees: z.number(),
        signLabels: z.array(
          z.object({
            edge: z.enum(["start", "end"]),
            point: pointSchema,
            sign: z.string(),
          }),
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

/** Pins the moment, so skies compared with each other share one minute. */
const AT_FIXED_TIME = 'time: "2026-03-20T04:30:00Z"';

/**
 * The angle a still sky starts at for a moment and longitude: apparent
 * sidereal time at Greenwich plus the longitude, from the engine directly.
 */
function expectedStartDegrees(time: Date, longitudeDegrees: number): number {
  return (((SiderealTime(time) * 15 + longitudeDegrees) % 360) + 360) % 360;
}

/**
 * Reads the starting angle out of a still sky's SVG.
 */
function startDegreesOf(svg: string): number {
  const match = /<g transform="rotate\((-?[\d.]+)\)">/u.exec(svg);

  return -Number(match?.[1]);
}

describe("caelundas api skyfield end-to-end suite", () => {
  let application: INestApplication<Server>;
  let url: string;

  /**
   * Sends one skyfield query with the given input literal and returns the
   * parsed JSON body.
   */
  async function query(input: string, selection = "svg"): Promise<unknown> {
    const response = await fetch(url, {
      body: JSON.stringify({
        query: `{ skyfield(input: { ${input} }) { ${selection} } }`,
      }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    return response.json();
  }

  /**
   * Asks for the sky and returns its SVG.
   */
  async function skyOf(input: string): Promise<string> {
    return skyfieldResponseSchema.parse(await query(input)).data.skyfield.svg;
  }

  beforeAll(async () => {
    // The skyfield reads no row, so the root module boots without Postgres.
    const module = await Test.createTestingModule({
      imports: [CaelundasApiModule],
    })
      .overrideModule(CaelundasDatabaseModule)
      .useModule(NoDatabaseModule)
      .overrideProvider(getRepositoryToken(Tag))
      .useValue({})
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

  it("draws a skyfield for a place and a window size", async () => {
    expect.hasAssertions();

    const svg = await skyOf(
      "latitudeDegrees: 40.7, longitudeDegrees: -74, width: 1100, height: 700",
    );

    expect(svg).toContain('aria-label="Slowly rotating star field"');
    expect(svg).toContain('viewBox="0 0 1152 704"');
    expect(svg).toContain("<animateTransform");
  });

  it("draws one sky for a window size within the same bucket", async () => {
    expect.hasAssertions();

    await expect(
      skyOf(`width: 1090, height: 690, ${AT_FIXED_TIME}`),
    ).resolves.toBe(await skyOf(`width: 1100, height: 700, ${AT_FIXED_TIME}`));
    await expect(
      skyOf(`width: 1153, height: 700, ${AT_FIXED_TIME}`),
    ).resolves.not.toBe(
      await skyOf(`width: 1152, height: 700, ${AT_FIXED_TIME}`),
    );
  });

  it("draws one sky for any moment within the same minute", async () => {
    expect.hasAssertions();

    const early = await skyOf(
      'width: 800, height: 600, time: "2026-03-20T04:30:01Z"',
    );
    const late = await skyOf(
      'width: 800, height: 600, time: "2026-03-20T04:30:58Z"',
    );
    const next = await skyOf(
      'width: 800, height: 600, time: "2026-03-20T04:31:01Z"',
    );

    expect(late).toBe(early);
    expect(next).not.toBe(early);
  });

  it("draws the sky with its defaults when only the size is given", async () => {
    expect.hasAssertions();

    await expect(skyOf("width: 800, height: 600")).resolves.toContain(
      'viewBox="0 0 832 640"',
    );
  });

  it("draws a still sky when asked", async () => {
    expect.hasAssertions();

    await expect(
      skyOf("width: 800, height: 600, still: true"),
    ).resolves.not.toContain("<animateTransform");
  });

  it("draws the zoomed-out tuning view in debug", async () => {
    expect.hasAssertions();

    await expect(
      skyOf("width: 800, height: 600, debug: true"),
    ).resolves.toContain(">pole</text>");
  });

  it("paints both background colors", async () => {
    expect.hasAssertions();

    const svg = await skyOf(
      'width: 800, height: 600, backgroundTopColor: "#123456", backgroundBottomColor: "abc"',
    );

    expect(svg).toContain('stop-color="#123456"');
    expect(svg).toContain('stop-color="#aabbcc"');
  });

  it("draws fewer stars at a brighter magnitude limit and a smaller scale", async () => {
    expect.hasAssertions();

    const all = await skyOf(`width: 800, height: 600, ${AT_FIXED_TIME}`);
    const bright = await skyOf(
      `width: 800, height: 600, faintestMagnitude: 2, ${AT_FIXED_TIME}`,
    );
    const small = await skyOf(
      `width: 800, height: 600, starScale: 0.5, ${AT_FIXED_TIME}`,
    );

    expect(bright.length).toBeLessThan(all.length);
    expect(small).not.toBe(all);
  });

  it("draws the figures it is asked for and the ecliptic on request", async () => {
    expect.hasAssertions();

    const none = await skyOf(
      'width: 800, height: 600, ecliptic: false, constellations: ["none"]',
    );
    const all = await skyOf(
      'width: 800, height: 600, ecliptic: false, constellations: ["all"], lineColor: "#ff0000", lineOpacity: 0.5, lineWidth: 2',
    );
    const ecliptic = await skyOf(
      'width: 800, height: 600, constellations: ["none"], eclipticColor: "#00ff00", eclipticOpacity: 0.4, eclipticWidth: 2',
    );

    expect(none).not.toContain("stroke-linecap");
    expect(all).toContain('stroke="#ff0000"');
    expect(ecliptic).toContain("stroke-dasharray");
    expect(ecliptic).toContain('stroke="#00ff00"');
  });

  it("draws borders on request, with or without the figures", async () => {
    expect.hasAssertions();

    const plain = await skyOf(
      'width: 800, height: 600, constellations: ["all"]',
    );
    const bordered = await skyOf(
      'width: 800, height: 600, constellations: ["all"], lines: false, boundaries: true, boundaryColor: "#00ffff", boundaryOpacity: 0.5, boundaryWidth: 2',
    );

    expect(plain).not.toContain('data-layer="boundaries"');
    expect(bordered).toContain('data-layer="boundaries"');
    expect(bordered).toContain('stroke="#00ffff"');
    expect(bordered).not.toContain('stroke="#ffffff" stroke-opacity="0.24"');
  });

  it("changes the view with the field of view, bottom altitude and speed", async () => {
    expect.hasAssertions();

    const base = await skyOf(
      `latitudeDegrees: 60, width: 800, height: 600, ${AT_FIXED_TIME}`,
    );
    const framed = await skyOf(
      `latitudeDegrees: 60, width: 800, height: 600, verticalFieldOfViewDegrees: 30, bottomAltitudeDegrees: 5, pixelsPerSecond: 30, ${AT_FIXED_TIME}`,
    );

    expect(framed).not.toBe(base);
  });

  it("rejects a size and a latitude it cannot draw", async () => {
    expect.hasAssertions();

    const tooSmall = errorResponseSchema.parse(
      await query("width: 0, height: 600"),
    );
    const southern = errorResponseSchema.parse(
      await query("width: 800, height: 600, latitudeDegrees: -10"),
    );

    expect(tooSmall.errors[0]?.message).toContain("width");
    expect(southern.errors[0]?.message).toContain("latitudeDegrees");
  });

  it("starts the sky at the sidereal angle of the time and longitude asked", async () => {
    expect.hasAssertions();

    const time = new Date("2026-03-20T04:30:00Z");
    const west = await skyOf(
      `width: 800, height: 600, still: true, time: "${time.toISOString()}", longitudeDegrees: -74`,
    );
    const east = await skyOf(
      `width: 800, height: 600, still: true, time: "${time.toISOString()}", longitudeDegrees: 16`,
    );

    expect(startDegreesOf(west)).toBeCloseTo(
      expectedStartDegrees(time, -74),
      3,
    );
    expect(startDegreesOf(east)).toBeCloseTo(expectedStartDegrees(time, 16), 3);
  });

  it("starts the sky at the sidereal angle of now when no time is given", async () => {
    expect.hasAssertions();

    const now = new Date("2026-06-15T12:00:00Z");

    // Only the date is faked: the server's real timers must keep running.
    vi.useFakeTimers({ now, toFake: ["Date"] });

    const svg = await skyOf("width: 800, height: 600, still: true");

    expect(startDegreesOf(svg)).toBeCloseTo(expectedStartDegrees(now, -74), 3);
  });

  it("returns the measurements only when they are asked for", async () => {
    expect.hasAssertions();

    const plain = await query(`width: 800, height: 600, ${AT_FIXED_TIME}`);
    const measured = measurementsResponseSchema.parse(
      await query(
        `width: 800, height: 600, ${AT_FIXED_TIME}`,
        "svg measurements { fieldOfViewClamped periodSeconds starsDrawn starsInCatalog svgLength }",
      ),
    );
    const { svg } = skyfieldResponseSchema.parse(plain).data.skyfield;

    expect(JSON.stringify(plain)).not.toContain("measurements");
    expect(measured.data.skyfield.measurements.svgLength).toBe(svg.length);
    expect(measured.data.skyfield.measurements.starsDrawn).toBeGreaterThan(0);
  });

  it("serves the same sky as equatorial data", async () => {
    expect.hasAssertions();

    const response = skyResponseSchema.parse(
      await query(
        'width: 800, height: 600, signs: ["all"], wheel: ["all"]',
        "sky { activeSeasonArc { slug } ecliptic localSiderealDegrees signLabels { edge sign point } wheelDivisions { slug points labelPoint } }",
      ),
    );
    const { sky } = response.data.skyfield;

    expect(sky.activeSeasonArc).toBeNull();
    expect(sky.ecliptic.length).toBeGreaterThan(360);
    expect(sky.signLabels).toHaveLength(24);
    expect(sky.wheelDivisions).toHaveLength(8);
  });

  it("compresses a response to a client that accepts it", async () => {
    expect.hasAssertions();

    const response = await fetch(url, {
      body: JSON.stringify({
        query: "{ skyfield(input: { width: 800, height: 600 }) { svg } }",
      }),
      headers: {
        "accept-encoding": "gzip",
        "content-type": "application/json",
      },
      method: "POST",
    });
    const body = skyfieldResponseSchema.parse(await response.json());

    expect(response.headers.get("content-encoding")).toBe("gzip");
    expect(body.data.skyfield.svg).toContain("<svg");
  });
});
