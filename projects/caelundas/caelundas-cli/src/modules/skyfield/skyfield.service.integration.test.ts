import fs from "node:fs";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import { useTemporaryDirectory } from "@codebase/testing";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  startCaelundasDatabase,
} from "../../../testing/support/database";

import { SkyfieldModule } from "./skyfield.module";
import { SkyfieldService } from "./skyfield.service";

import type { SkyfieldFiles } from "./skyfield.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const CATALOG = [
  '"id","hip","proper","ra","dec","mag","ci"',
  '54060,54061,"Dubhe",11.062130,61.751033,1.81,1.061',
  '53909,53910,"",11.030690,56.382427,2.34,0.033',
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
          [
            [15, 10],
            [30, 10],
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
  let database: DatabaseTestingModule;
  const getDirectory = useTemporaryDirectory("skyfield");
  let files: SkyfieldFiles;
  let service: SkyfieldService;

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

    database = await startCaelundasDatabase([LoggerModule, SkyfieldModule]);
    service = database.module.get(SkyfieldService);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  it("writes the stars, the constellations, their edges and their borders", async () => {
    await service.ingest(files);

    await expect(
      database.dataSource.query(
        `select hipparcos_number, magnitude, name from stars order by hipparcos_number`,
      ),
    ).resolves.toStrictEqual([
      { hipparcos_number: "53910", magnitude: 2.3, name: null },
      { hipparcos_number: "54061", magnitude: 1.8, name: "Dubhe" },
    ]);
    await expect(
      database.dataSource.query(
        `select designation, name, is_zodiac from constellations order by designation`,
      ),
    ).resolves.toStrictEqual([
      { designation: "Leo", is_zodiac: true, name: "Leo" },
      { designation: "UMa", is_zodiac: false, name: "Ursa Major" },
    ]);
    await expect(
      database.dataSource.query(
        `select constellation_id, source_node, target_node from constellation_edges`,
      ),
    ).resolves.toStrictEqual([
      { constellation_id: "UMa", source_node: "54061", target_node: "53910" },
    ]);
    await expect(
      database.dataSource.query(
        `select first_constellation_id, second_constellation_id, sequence, points from constellation_boundaries order by sequence`,
      ),
    ).resolves.toStrictEqual([
      {
        first_constellation_id: "Leo",
        points: [
          [11.0621, 61.751],
          [11.0307, 56.382],
        ],
        second_constellation_id: "UMa",
        sequence: 0,
      },
      {
        first_constellation_id: "Leo",
        points: [
          [1, 10],
          [2, 10],
        ],
        second_constellation_id: "UMa",
        sequence: 1,
      },
    ]);
  });

  it("replaces what an earlier run wrote rather than adding to it", async () => {
    await service.ingest(files);
    const rows = await service.ingest(files);

    expect(rows.stars).toHaveLength(2);
    await expect(
      database.dataSource.query(`select count(*) as count from stars`),
    ).resolves.toStrictEqual([{ count: "2" }]);
    await expect(
      database.dataSource.query(
        `select count(*) as count from constellation_boundaries`,
      ),
    ).resolves.toStrictEqual([{ count: "2" }]);
  });
});
