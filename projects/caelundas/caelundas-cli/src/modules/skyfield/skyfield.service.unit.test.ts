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

import {
  CONSTELLATION_SAVE_CHUNK_SIZE,
  POSTGRES_MAXIMUM_PARAMETERS,
} from "../../caelundas-cli.constants";

import { SkyfieldRowsService } from "./modules/skyfield-rows/skyfield-rows.service";
import { SkyfieldSourcesService } from "./modules/skyfield-sources/skyfield-sources.service";
import { SkyfieldService } from "./skyfield.service";

import type { SkyfieldFiles } from "./skyfield.types";
import type { EntityManager } from "typeorm";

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

describe(SkyfieldService, () => {
  const manager = createMock<EntityManager>();
  const getDirectory = useTemporaryDirectory("skyfield");
  let files: SkyfieldFiles;
  let service: SkyfieldService;

  const testingModuleOptions = {
    providers: [
      SkyfieldRowsService,
      SkyfieldSourcesService,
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
});
