import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldSourceError } from "../skyfield-sources/skyfield-sources.constants";

import { SkyfieldRowsService } from "./skyfield-rows.service";

import type { CatalogStar } from "../../skyfield.types";

const HEADER = '"id","hip","proper","ra","dec","mag","ci"';

/**
 * A HYG CSV of the rows given after its header.
 */
function createCatalog(...rows: string[]): string {
  return [HEADER, ...rows, ""].join("\n");
}

const DUBHE: CatalogStar = {
  colorIndex: 1.06,
  declinationDegrees: 61.751,
  hipparcosNumber: 54_061,
  magnitude: 1.8,
  name: "Dubhe",
  rightAscensionHours: 11.0621,
};

const MERAK: CatalogStar = {
  colorIndex: 0.03,
  declinationDegrees: 56.382,
  hipparcosNumber: 53_910,
  magnitude: 2.3,
  name: "Merak",
  rightAscensionHours: 11.0307,
};

const FAINT: CatalogStar = {
  colorIndex: 0.5,
  declinationDegrees: 10,
  hipparcosNumber: 1,
  magnitude: 7.2,
  name: null,
  rightAscensionHours: 1,
};

describe(SkyfieldRowsService, () => {
  const subject = new SkyfieldRowsService();

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldRowsService);

    expect(instance).toBeInstanceOf(SkyfieldRowsService);
  });

  describe("parseStarCatalog", () => {
    it("reads every star with a Hipparcos number, from pole to pole", () => {
      const catalog = createCatalog(
        "0,,Sol,0.0,0.0,-26.7,0.656",
        '54060,54061,"Dubhe",11.062130,61.751033,1.81,1.061',
        '1,1,"",1.0,10.0,7.2,0.5',
        '2,,"",2.0,20.0,4.0,0.1',
        '3,3,"",3.0,-60.0,1.0,0.1',
        '4,4,"",4.0,-44.9,5.0,',
      );

      expect(subject.parseStarCatalog(catalog)).toStrictEqual([
        DUBHE,
        FAINT,
        {
          colorIndex: 0.1,
          declinationDegrees: -60,
          hipparcosNumber: 3,
          magnitude: 1,
          name: null,
          rightAscensionHours: 3,
        },
        {
          colorIndex: 0.6,
          declinationDegrees: -44.9,
          hipparcosNumber: 4,
          magnitude: 5,
          name: null,
          rightAscensionHours: 4,
        },
      ]);
    });

    it("refuses a catalog without a column it reads", () => {
      expect(() => subject.parseStarCatalog('"id","ra"\n1,2\n')).toThrow(
        SkyfieldSourceError,
      );
    });
  });

  describe("findStar", () => {
    const index = subject.indexStars([DUBHE, MERAK]);

    it("finds the star a vertex lies on, right ascension given in degrees", () => {
      expect(subject.findStar(index, [165.9319, 61.751])).toBe(DUBHE);
      expect(subject.findStar(index, [165.4605 - 360, 56.3824])).toBe(MERAK);
    });

    it("finds nothing farther than the tolerance from every star", () => {
      expect(subject.findStar(index, [165.9319, 61.9])).toBeUndefined();
      expect(subject.findStar(index, [10, -30])).toBeUndefined();
    });
  });

  describe("parseConstellations", () => {
    it("reads a constellation drawn in two parts once, by its whole name", () => {
      const file = JSON.stringify({
        features: [
          { id: "Ser", properties: { name: "Serpens Caput" } },
          { id: "Ser", properties: { name: "Serpens Cauda" } },
        ],
      });

      expect(subject.parseConstellations(file)).toStrictEqual([
        { designation: "Ser", isZodiac: false, name: "Serpens" },
      ]);
    });

    it("reads each designation and name, marking the zodiac", () => {
      const file = JSON.stringify({
        features: [
          { id: "UMa", properties: { name: "Ursa Major" } },
          { id: "Sco", properties: { name: "Scorpius" } },
        ],
      });

      expect(subject.parseConstellations(file)).toStrictEqual([
        { designation: "UMa", isZodiac: false, name: "Ursa Major" },
        { designation: "Sco", isZodiac: true, name: "Scorpius" },
      ]);
    });
  });

  describe("parseConstellationBoundaries", () => {
    const known: ReadonlySet<string> = new Set(["Cen", "Mus", "Oph", "Ser"]);

    it("normalizes right ascension into [0, 24) hours and keeps every declination", () => {
      const file = JSON.stringify({
        features: [
          {
            geometry: {
              coordinates: [
                [
                  [-15, -60],
                  [375, 10],
                ],
              ],
            },
            ids: "Cen,Mus",
          },
        ],
      });

      expect(subject.parseConstellationBoundaries(file, known)).toStrictEqual([
        {
          firstConstellationId: "Cen",
          points: [
            [23, -60],
            [1, 10],
          ],
          secondConstellationId: "Mus",
          sequence: 0,
        },
      ]);
    });

    it("sorts each pair alphabetically and numbers its borders from 0 across features", () => {
      const file = JSON.stringify({
        features: [
          {
            geometry: {
              coordinates: [
                [
                  [15, 0],
                  [30, 0],
                ],
                [
                  [45, 1],
                  [60, 1],
                ],
              ],
            },
            ids: "Mus,Cen",
          },
          {
            geometry: {
              coordinates: [
                [
                  [75, 2],
                  [90, 2],
                ],
              ],
            },
            ids: "Cen,Mus",
          },
          {
            geometry: {
              coordinates: [
                [
                  [105, 3],
                  [120, 3],
                ],
              ],
            },
            ids: "Ser,Oph",
          },
        ],
      });

      expect(
        subject
          .parseConstellationBoundaries(file, known)
          .map(({ firstConstellationId, secondConstellationId, sequence }) => [
            firstConstellationId,
            secondConstellationId,
            sequence,
          ]),
      ).toStrictEqual([
        ["Cen", "Mus", 0],
        ["Cen", "Mus", 1],
        ["Cen", "Mus", 2],
        ["Oph", "Ser", 0],
      ]);
    });

    it("refuses a border naming a constellation it does not know", () => {
      const file = JSON.stringify({
        features: [
          {
            geometry: {
              coordinates: [
                [
                  [15, 0],
                  [30, 0],
                ],
              ],
            },
            ids: "Cen,Xxx",
          },
        ],
      });

      expect(() => subject.parseConstellationBoundaries(file, known)).toThrow(
        SkyfieldSourceError,
      );
    });

    it("refuses a border that does not name exactly two constellations", () => {
      const file = JSON.stringify({
        features: [
          {
            geometry: {
              coordinates: [
                [
                  [15, 0],
                  [30, 0],
                ],
              ],
            },
            ids: "Cen",
          },
        ],
      });

      expect(() => subject.parseConstellationBoundaries(file, known)).toThrow(
        SkyfieldSourceError,
      );
    });

    it("refuses a polyline with fewer than two vertices", () => {
      const file = JSON.stringify({
        features: [
          {
            geometry: { coordinates: [[[15, 0]]] },
            ids: "Cen,Mus",
          },
        ],
      });

      expect(() => subject.parseConstellationBoundaries(file, known)).toThrow(
        SkyfieldSourceError,
      );
    });
  });

  describe("traceConstellationEdges", () => {
    const index = subject.indexStars([DUBHE, MERAK]);

    it("joins each pair of vertices it finds stars for, once", () => {
      const file = JSON.stringify({
        features: [
          {
            geometry: {
              coordinates: [
                [
                  [165.9319, 61.751],
                  [165.4605, 56.3824],
                  [10, -30],
                ],
                [
                  [165.4605, 56.3824],
                  [165.9319, 61.751],
                ],
              ],
            },
            id: "UMa",
          },
        ],
      });

      expect([...subject.traceConstellationEdges(file, index)]).toStrictEqual([
        ["UMa", [{ sourceNode: 54_061, targetNode: 53_910 }]],
      ]);
    });
  });

  describe("buildSkyfieldRows", () => {
    it("stores the stars bright enough or in a figure, and each constellation with its figure's edges", () => {
      const rows = subject.buildSkyfieldRows({
        borders: JSON.stringify({ features: [] }),
        constellations: JSON.stringify({
          features: [{ id: "UMa", properties: { name: "Ursa Major" } }],
        }),
        lines: JSON.stringify({
          features: [
            {
              geometry: {
                coordinates: [
                  [
                    [165.9319, 61.751],
                    [15, 10],
                  ],
                ],
              },
              id: "UMa",
            },
          ],
        }),
        stars: createCatalog(
          '54060,54061,"Dubhe",11.062130,61.751033,1.81,1.061',
          '1,1,"",1.0,10.0,7.2,0.5',
          '2,2,"",2.0,10.0,7.3,0.5',
        ),
      });

      expect(rows).toStrictEqual({
        boundaries: [],
        constellations: [
          {
            designation: "UMa",
            edges: [{ sourceNode: 54_061, targetNode: 1 }],
            isZodiac: false,
            name: "Ursa Major",
          },
        ],
        stars: [DUBHE, FAINT],
      });
    });
  });
});
