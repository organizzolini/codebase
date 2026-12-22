import { Horizon, Observer, SiderealTime } from "astronomy-engine";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldColorsService } from "../skyfield-colors/skyfield-colors.service";
import { SkyfieldSiderealTimeService } from "../skyfield-sidereal-time/skyfield-sidereal-time.service";

import { SkyfieldAlmanacService } from "./modules/skyfield-almanac/skyfield-almanac.service";
import { SkyfieldBoundariesService } from "./modules/skyfield-boundaries/skyfield-boundaries.service";
import { SkyfieldEclipticService } from "./modules/skyfield-ecliptic/skyfield-ecliptic.service";
import { SkyfieldLinesService } from "./modules/skyfield-lines/skyfield-lines.service";
import { SkyfieldOptionsService } from "./modules/skyfield-options/skyfield-options.service";
import { SkyfieldProjectionService } from "./modules/skyfield-projection/skyfield-projection.service";
import { SkyfieldStarsService } from "./modules/skyfield-stars/skyfield-stars.service";
import { SkyfieldViewService } from "./modules/skyfield-view/skyfield-view.service";
import { SkyfieldSvgService } from "./skyfield-svg.service";

import type { StarRow } from "../../skyfield.types";

// A field of stars every half hour of right ascension and every four degrees
// of declination, magnitudes 1 to 5 in turn, so every part of the sky the
// window can show holds stars to check.
const stars: readonly StarRow[] = Array.from(
  { length: 48 * 33 },
  (_, index) => [
    (index % 48) / 2,
    -40 + Math.floor(index / 48) * 4,
    1 + (index % 5),
    0.6,
  ],
);
const LATITUDE = 40.73;
const LONGITUDE = -74;
const WIDTH = 1100;
const HEIGHT = 700;
const FIELD_OF_VIEW = 20;
const RADIANS = Math.PI / 180;

// An independent oracle for where the pole-centered projection puts a star.
// It restates the geometry from the handoff rather than reading the module.
function tangentOfHalf(degrees: number): number {
  return Math.tan((degrees * RADIANS) / 2);
}

const scale =
  HEIGHT / (tangentOfHalf(LATITUDE) - tangentOfHalf(LATITUDE - FIELD_OF_VIEW));
const poleY = -scale * tangentOfHalf(LATITUDE - FIELD_OF_VIEW);

function leftOfCenter(star: StarRow, startAngleDegrees: number): boolean {
  const { x, y } = poleFrame(star);
  const angle = startAngleDegrees * RADIANS;

  return x * Math.cos(angle) + y * Math.sin(angle) < 0;
}

function onScreen(star: StarRow, startAngleDegrees: number): boolean {
  const { x, y } = poleFrame(star);
  const angle = startAngleDegrees * RADIANS;
  const screenX = WIDTH / 2 + x * Math.cos(angle) + y * Math.sin(angle);
  const screenY = poleY - x * Math.sin(angle) + y * Math.cos(angle);

  return screenX >= 0 && screenX <= WIDTH && screenY >= 0 && screenY <= HEIGHT;
}

function poleFrame(star: StarRow): { x: number; y: number } {
  const radius = ringRadius(star);
  const angle = star[0] * 15 * RADIANS;

  return { x: radius * Math.sin(angle), y: -radius * Math.cos(angle) };
}

function ringRadius(star: StarRow): number {
  return scale * tangentOfHalf(90 - star[1]);
}

// New York's band facing north, the oracle's geometry, with no ecliptic.
const baseOptions = {
  bottomAltitudeDegrees: 0,
  ecliptic: false,
  height: HEIGHT,
  latitudeDegrees: LATITUDE,
  localSiderealDegrees: 0,
  pixelsPerSecond: 12,
  stars,
  verticalFieldOfViewDegrees: FIELD_OF_VIEW,
  width: WIDTH,
} as const;

describe(SkyfieldSvgService, () => {
  let sidereal: SkyfieldSiderealTimeService;
  let service: SkyfieldSvgService;

  const providers = [
    SkyfieldAlmanacService,
    SkyfieldBoundariesService,
    SkyfieldColorsService,
    SkyfieldEclipticService,
    SkyfieldLinesService,
    SkyfieldOptionsService,
    SkyfieldProjectionService,
    SkyfieldSiderealTimeService,
    SkyfieldStarsService,
    SkyfieldViewService,
  ];

  beforeAll(async () => {
    const built = await buildTestingModule(SkyfieldSvgService, { providers });

    service = built.instance;
    sidereal = built.module.get(SkyfieldSiderealTimeService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldSvgService, {
      providers,
    });

    expect(instance).toBeInstanceOf(SkyfieldSvgService);
  });

  describe("build", () => {
    it.each([
      "2026-10-20T01:00:00Z",
      "2026-10-20T05:00:00Z",
      "2026-12-21T03:00:00Z",
      "2027-03-10T02:00:00Z",
    ])("agrees with astronomy-engine on which way is west at %s", (iso) => {
      const instant = new Date(iso);
      const start = sidereal.localDegrees(
        instant,
        LONGITUDE,
        SiderealTime(instant),
      );
      const observer = new Observer(LATITUDE, LONGITUDE, 0);
      const visible = stars.filter(
        (star) => star[2] <= 5.5 && onScreen(star, start),
      );
      const mismatches = visible.filter((star) => {
        const horizon = Horizon(instant, observer, star[0], star[1], "normal");
        const west = horizon.azimuth > 180;
        const altitudeOff =
          horizon.altitude < -1 || horizon.altitude > FIELD_OF_VIEW + 1;

        return leftOfCenter(star, start) !== west || altitudeOff;
      });

      expect(visible.length).toBeGreaterThan(20);
      expect(mismatches).toStrictEqual([]);
    });

    it("draws every star whose ring crosses the window at its position", () => {
      const { measurements, svg } = service.build({
        ...baseOptions,
        faintestMagnitude: 5.5,
      });
      const crossing = stars.filter(
        (star) =>
          star[2] <= 5.5 &&
          ringRadius(star) >= -poleY - 24 &&
          ringRadius(star) <= Math.hypot(WIDTH / 2, HEIGHT - poleY) + 24,
      );
      const missing = crossing.filter((star) => {
        const { x, y } = poleFrame(star);

        return !svg.includes(`cx="${x.toFixed(1)}" cy="${y.toFixed(1)}"`);
      });

      expect(measurements.starsDrawn).toBe(crossing.length);
      expect(missing).toStrictEqual([]);
    });

    it("draws the figures it is given beneath the stars, turning with them", () => {
      const { measurements, svg } = service.build({
        ...baseOptions,
        constellationSegments: [
          { from: [2, 50], name: "Test", to: [3, 45], zodiac: false },
          { from: [2, -80], name: "Test", to: [3, -85], zodiac: false },
        ],
      });

      expect(measurements.segmentsDrawn).toBe(1);
      expect(svg.indexOf("<animateTransform")).toBeLessThan(
        svg.indexOf("<polyline"),
      );
      expect(svg.indexOf("<polyline")).toBeLessThan(svg.indexOf("<circle"));
    });

    it("draws constellation borders after the ecliptic and before the figures, only when given", () => {
      const options = {
        ...baseOptions,
        constellationSegments: [
          { from: [2, 25], name: "Test", to: [3, 20], zodiac: false },
        ],
        ecliptic: true,
        latitudeDegrees: 75,
      } as const;
      const plain = service.build(options);
      const { svg } = service.build({
        ...options,
        constellationBoundaries: [
          {
            first: { name: "One", zodiac: false },
            points: [
              [2, 25],
              [3, 20],
            ],
            second: { name: "Two", zodiac: false },
          },
        ],
      });

      expect(plain.svg).not.toContain('data-layer="boundaries"');
      expect(svg).toContain('data-layer="ecliptic"');
      expect(svg).toContain('<g stroke="#ffffff" stroke-opacity="0.24"');
      expect(svg.indexOf('data-layer="ecliptic"')).toBeLessThan(
        svg.indexOf('data-layer="boundaries"'),
      );
      expect(svg.indexOf('data-layer="boundaries"')).toBeLessThan(
        svg.indexOf('<g stroke="#ffffff" stroke-opacity="0.24"'),
      );
    });

    it("draws the ecliptic only when asked, beneath the stars", () => {
      const plain = service.build({ ...baseOptions, latitudeDegrees: 75 });
      const { svg } = service.build({
        ...baseOptions,
        ecliptic: true,
        latitudeDegrees: 75,
      });

      expect(plain.svg).not.toContain('data-layer="ecliptic"');
      expect(svg).toContain('data-layer="ecliptic"');
      expect(svg.indexOf('data-layer="ecliptic"')).toBeLessThan(
        svg.indexOf("<circle"),
      );
    });

    it("draws no figure unless it is given one", () => {
      const { measurements, svg } = service.build(baseOptions);

      expect(measurements.segmentsDrawn).toBe(0);
      expect(svg).not.toContain("<polyline");
    });

    it("starts at minus the sidereal angle and turns one full circle", () => {
      const { svg } = service.build({
        ...baseOptions,
        localSiderealDegrees: 100,
      });

      expect(svg).toContain('from="-100.000" to="-460.000"');
    });

    it("stands still at minus the sidereal angle, the animation's starting angle", () => {
      const { svg } = service.build({
        ...baseOptions,
        localSiderealDegrees: 100,
        still: true,
      });

      expect(svg).toContain('<g transform="rotate(-100.000)">');
      expect(svg).not.toContain("animateTransform");
    });

    it("draws the background gradient in the colors it is given", () => {
      const { svg } = service.build({
        ...baseOptions,
        backgroundBottomColor: "#123",
        backgroundTopColor: "A0B1C2",
      });
      const plain = service.build(baseOptions).svg;

      expect(svg).toContain('offset="0" stop-color="#a0b1c2"');
      expect(svg).toContain('offset="1" stop-color="#112233"');
      expect(plain).toContain('offset="0" stop-color="#04060f"');
      expect(plain).toContain('offset="1" stop-color="#0d1533"');
    });

    it("keeps anything but a hexadecimal color out of the markup", () => {
      const { svg } = service.build({
        ...baseOptions,
        backgroundTopColor: 'red"/><script>',
      });

      expect(svg).not.toContain("<script>");
      expect(svg).toContain('offset="0" stop-color="#04060f"');
    });

    it("puts the pole above the top edge and sets the period from the speed", () => {
      const slow = service.build(baseOptions).measurements;
      const fast = service.build({
        ...baseOptions,
        pixelsPerSecond: 24,
      }).measurements;

      expect(slow.poleDistanceAboveScreen).toBeCloseTo(679.9, 0);
      expect(slow.periodSeconds).toBeCloseTo(539.3, 0);
      expect(fast.periodSeconds).toBeCloseTo(slow.periodSeconds / 2, 6);
    });

    it("reduces a field of view that would put the pole on screen", () => {
      const { measurements } = service.build({
        ...baseOptions,
        bottomAltitudeDegrees: 5,
        latitudeDegrees: 25,
        verticalFieldOfViewDegrees: 30,
      });

      expect(measurements.fieldOfViewClamped).toBe(true);
      expect(measurements.verticalFieldOfViewDegrees).toBe(19);
      expect(measurements.poleDistanceAboveScreen).toBeGreaterThan(0);
    });

    it("draws the full view from the pole, latitude 90, with finite numbers", () => {
      const { measurements, svg } = service.build({
        ...baseOptions,
        bottomAltitudeDegrees: 0,
        ecliptic: true,
        latitudeDegrees: 90,
        verticalFieldOfViewDegrees: 90,
      });

      expect(measurements.verticalFieldOfViewDegrees).toBe(89);
      expect(measurements.poleDistanceAboveScreen).toBeGreaterThan(0);
      expect(Number.isFinite(measurements.periodSeconds)).toBe(true);
      expect(measurements.starsDrawn).toBeGreaterThan(0);
      expect(svg).toContain('data-layer="ecliptic"');
      expect(svg).not.toMatch(/NaN|Infinity/u);
    });

    it("colors stars along the ramp and clamps out-of-range indexes", () => {
      const sample: readonly StarRow[] = [
        [3, 55, 4, -0.4],
        [6, 55, 4, 0.4],
        [9, 55, 4, 5],
      ];
      const { svg } = service.build({ ...baseOptions, stars: sample });

      expect(svg).toContain('<g fill="#9bb0ff">');
      expect(svg).toContain('<g fill="#f8f7ff">');
      expect(svg).toContain('<g fill="#ff9a55">');
    });

    it("adds a glow only behind bright stars", () => {
      const bright = service.build({
        ...baseOptions,
        stars: [[3, 55, 0, 0.6]],
      });
      const faint = service.build({ ...baseOptions, stars: [[3, 55, 5, 0.6]] });

      expect(bright.svg).toContain('fill="url(#star-glow)"');
      expect(faint.svg).not.toContain('fill="url(#star-glow)"');
    });

    it("draws the zoomed-out tuning view only when asked", () => {
      const tuning = service.build({ ...baseOptions, debug: true }).svg;
      const backdrop = service.build(baseOptions).svg;

      expect(tuning).toContain('preserveAspectRatio="xMidYMid meet"');
      expect(tuning).toContain(">pole</text>");
      expect(backdrop).toContain('preserveAspectRatio="xMidYMid slice"');
      expect(backdrop).not.toContain(">pole</text>");
    });
  });

  it("colors the reddest stars from the last stretch of the ramp", () => {
    expect.hasAssertions();

    const reddest = service.build({
      ...baseOptions,
      stars: stars.map(([hours, degrees, magnitude]) => [
        hours,
        degrees,
        magnitude,
        1.8,
      ]),
    }).svg;

    expect(reddest).toContain('<g fill="#ffa663">');
  });
});
