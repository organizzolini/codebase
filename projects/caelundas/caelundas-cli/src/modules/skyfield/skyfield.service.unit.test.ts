import fs from "node:fs";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  Constellation,
  ConstellationBoundary,
  Star,
} from "@codebase/caelundas-db";
import { useTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { POSTGRES_MAXIMUM_PARAMETERS } from "../../caelundas-cli.constants";

import {
  CONSTELLATION_SAVE_CHUNK_SIZE,
  SkyfieldSourceError,
} from "./skyfield.constants";
import { SkyfieldService } from "./skyfield.service";

import type { CatalogStar, SkyfieldFiles } from "./skyfield.types";
import type { LoggerService } from "@codebase/observability";
import type { EntityManager, Repository } from "typeorm";

const CATALOG = [
  '"id","hip","proper","ra","dec","mag","ci"',
  '54060,54061,"Dubhe",11.062130,61.751033,1.81,1.061',
  '53909,53910,"Merak",11.030690,56.382427,2.34,0.033',
  "",
].join("\n");

const CONSTELLATIONS = JSON.stringify({
  features: [
    { id: "UMa", properties: { name: "Ursa Major" } },
    { id: "Leo", properties: { name: "Leo" } },
  ],
});

const BORDERS = JSON.stringify({
  features: [
    {
      geometry: {
        coordinates: [
          [
            [165.9319, 61.751],
            [165.4604, 56.3824],
          ],
        ],
      },
      ids: "Leo,UMa",
    },
  ],
});

const LINES = JSON.stringify({
  features: [
    {
      geometry: {
        coordinates: [
          [
            [165.9319, 61.751],
            [165.4604, 56.3824],
          ],
        ],
      },
      id: "UMa",
    },
  ],
});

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
  rightAscensionHours: 11.0621,
};

const MERAK: CatalogStar = {
  colorIndex: 0.03,
  declinationDegrees: 56.382,
  hipparcosNumber: 53_910,
  magnitude: 2.3,
  rightAscensionHours: 11.0307,
};

const FAINT: CatalogStar = {
  colorIndex: 0.5,
  declinationDegrees: 10,
  hipparcosNumber: 1,
  magnitude: 7.2,
  rightAscensionHours: 1,
};

describe(SkyfieldService, () => {
  const manager = createMock<EntityManager>();
  const getDirectory = useTemporaryDirectory("skyfield");
  let files: SkyfieldFiles;
  let service: SkyfieldService;

  const testingModuleOptions = {
    providers: [
      {
        provide: getRepositoryToken(Star),
        useValue: {
          manager: {
            transaction: async (
              work: (transaction: EntityManager) => Promise<unknown>,
            ): Promise<unknown> => work(manager),
          },
        },
      },
    ],
  };

  beforeAll(async () => {
    const directory = getDirectory();
    files = {
      borders: path.join(directory, "constellations.borders.json"),
      constellations: path.join(directory, "constellations.json"),
      lines: path.join(directory, "constellations.lines.json"),
      stars: path.join(directory, "hyg.csv"),
    };
    fs.writeFileSync(files.borders, BORDERS);
    fs.writeFileSync(files.constellations, CONSTELLATIONS);
    fs.writeFileSync(files.lines, LINES);
    fs.writeFileSync(files.stars, CATALOG);

    ({ instance: service } = await buildTestingModule(
      SkyfieldService,
      testingModuleOptions,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SkyfieldService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(SkyfieldService);
  });

  it("empties the boundaries, then the constellations whose edges cascade, then the stars, and writes the boundaries after the constellations they join", async () => {
    const rows = await service.ingest(files);
    const deletion = manager.createQueryBuilder().delete();

    expect(rows.stars).toHaveLength(2);
    expect(deletion.from).toHaveBeenNthCalledWith(1, ConstellationBoundary);
    expect(deletion.from).toHaveBeenNthCalledWith(2, Constellation);
    expect(deletion.from).toHaveBeenNthCalledWith(3, Star);
    expect(deletion.from).toHaveBeenCalledTimes(3);
    expect(manager.insert).toHaveBeenNthCalledWith(1, Star, expect.any(Array));
    expect(manager.save).toHaveBeenCalledExactlyOnceWith(
      Constellation,
      [
        {
          designation: "UMa",
          edges: [{ sourceNode: 54_061, targetNode: 53_910 }],
          isZodiac: false,
          name: "Ursa Major",
        },
        { designation: "Leo", edges: [], isZodiac: true, name: "Leo" },
      ],
      { chunk: CONSTELLATION_SAVE_CHUNK_SIZE },
    );
    expect(manager.insert).toHaveBeenNthCalledWith(2, ConstellationBoundary, [
      {
        firstConstellationId: "Leo",
        points: [
          [11.0621, 61.751],
          [11.0307, 56.382],
        ],
        secondConstellationId: "UMa",
        sequence: 0,
      },
    ]);
    expect(manager.insert).toHaveBeenCalledTimes(2);
  });

  it("splits a catalog wider than one statement allows into batches under the parameter limit", async () => {
    const count = 14_000;
    const catalog = [
      '"id","hip","proper","ra","dec","mag","ci"',
      ...Array.from(
        { length: count },
        (_value, index) =>
          `${String(index + 1)},${String(index + 1)},"",1.5,10,3,0.5`,
      ),
    ].join("\n");
    fs.writeFileSync(files.stars, catalog);
    vi.mocked(manager.insert).mockClear();

    await service.ingest(files);
    const starBatches = vi
      .mocked(manager.insert)
      .mock.calls.filter(([target]) => target === Star)
      .map(([, rows]) => rows as readonly unknown[]);

    expect(starBatches.length).toBeGreaterThan(1);
    expect(starBatches.flat()).toHaveLength(count);

    for (const rows of starBatches) {
      expect(rows.length * 5).toBeLessThanOrEqual(POSTGRES_MAXIMUM_PARAMETERS);
    }
  });

  describe("catalog and figure methods", () => {
    const subject = new SkyfieldService(
      createMock<Repository<Star>>(),
      createMock<LoggerService>(),
    );

    describe("parseStarCatalog", () => {
      it("reads every star with a Hipparcos number at -45 degrees or north", () => {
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
            colorIndex: 0.6,
            declinationDegrees: -44.9,
            hipparcosNumber: 4,
            magnitude: 5,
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

        expect(subject.parseConstellationBoundaries(file, known)).toStrictEqual(
          [
            {
              firstConstellationId: "Cen",
              points: [
                [23, -60],
                [1, 10],
              ],
              secondConstellationId: "Mus",
              sequence: 0,
            },
          ],
        );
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
            .map(
              ({ firstConstellationId, secondConstellationId, sequence }) => [
                firstConstellationId,
                secondConstellationId,
                sequence,
              ],
            ),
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

        expect([...subject.traceConstellationEdges(file, index)]).toStrictEqual(
          [["UMa", [{ sourceNode: 54_061, targetNode: 53_910 }]]],
        );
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
});
