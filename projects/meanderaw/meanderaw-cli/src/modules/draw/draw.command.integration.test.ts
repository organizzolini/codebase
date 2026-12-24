import { createMock } from "@golevelup/ts-vitest";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from "vitest";

import {
  CodeModule,
  DrawingModule,
  GeometryService,
  MatrixModule,
  SvgService,
  TileService,
} from "@codebase/meanderaw-core";
import {
  Meander,
  MEANDERAW_DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
  MeanderawDatabaseModule,
  MeanderawDatabaseService,
} from "@codebase/meanderaw-db";
import { LoggerService } from "@codebase/observability";
import {
  type DatabaseTestingModule,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import { storedAttributes } from "../../../testing/bridge";
import { snapshot } from "../../../testing/draw-snapshot";
import { AttributesModule } from "../attributes/attributes.module";
import { AttributesService } from "../attributes/attributes.service";
import { AttributeCatalogModule } from "../attributes/modules/attribute-catalog/attribute-catalog.module";
import { AttributeCatalogService } from "../attributes/modules/attribute-catalog/attribute-catalog.service";

import { DrawCommand } from "./draw.command";
import { DrawCodeService } from "./modules/draw-code/draw-code.service";
import { DrawRecordService } from "./modules/draw-record/draw-record.service";
import { DrawRunService } from "./modules/draw-run/draw-run.service";
import { DrawWriteService } from "./modules/draw-write/draw-write.service";

import type { Repository } from "typeorm";

/** A meander holding the `whirl` pattern, three rows deep. */
const WHIRL = "04x03y6354c69c8a39";

/**
 * Drives `DrawCommand`'s `--code` mode against a real TypeORM connection to
 * a throwaway Postgres container, per spec #813's Testing
 * Decisions: this is the highest seam for the CLI's new single-drawing
 * path, and it asserts on persisted rows rather than on a mocked service
 * graph.
 *
 * The module is booted by `startDatabaseTestingModule`, which points
 * `MeanderawDatabaseModule` at a fresh, migrated schema instead of the
 * local database.
 */
describe("drawCommand --code mode", () => {
  let command: DrawCommand;
  let database: DatabaseTestingModule;
  let repository: Repository<Meander>;

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: MeanderawDatabaseModule,
      entities: [...MEANDERAW_DATABASE_ENTITIES],
      imports: [
        AttributesModule,
        CodeModule,
        DrawingModule,
        MatrixModule,
        AttributeCatalogModule,
      ],
      migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      project: "meanderaw",
      providers: [
        DrawCommand,
        DrawCodeService,
        DrawRecordService,
        DrawWriteService,
        GeometryService,
        TileService,
        SvgService,
        {
          provide: DrawRunService,
          useValue: createMock<DrawRunService>(),
        },
        {
          provide: LoggerService,
          useValue: createMock<LoggerService>(),
        },
      ],
    });

    command = await database.module.resolve(DrawCommand);
    repository = database.repository(Meander);
  });

  beforeEach(async () => {
    // The migrated schema persists across the cases one container serves,
    // so each case starts from an empty table.
    await database.module.get(MeanderawDatabaseService).clear();
  });

  afterAll(async () => {
    await database.close();
  });

  it("writes exactly one row, decoded and rendered by the generic pipeline", async () => {
    await command.run([], {
      code: "3c9a",
      columns: 2,
      rows: 2,
    });

    const rows = await repository.find();

    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      code: "02x02y3c9a",
      columns: 2,
      isHardcoded: true,
      lattice: "3c9a",
      repeats: 1,
      rows: 2,
    });
    await expect(
      storedAttributes(database.dataSource, "02x02y3c9a"),
    ).resolves.not.toHaveProperty("crossCount");
    await expect(
      storedAttributes(database.dataSource, "02x02y3c9a"),
    ).resolves.not.toHaveProperty("forkCount");
    expect(rows[0]).not.toHaveProperty("pitch");
  });

  it("writes a self-contained formatted code directly without requiring --rows and --columns", async () => {
    await command.run([], {
      code: "02x02y3c9a",
    });

    const rows = await repository.find();

    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      code: "02x02y3c9a",
      columns: 2,
      lattice: "3c9a",
      repeats: 1,
      rows: 2,
    });
  });

  it("populates a row's Attributes from its Code, for a code with a three-armed ink junction", async () => {
    await command.run([], {
      code: "e",
      columns: 1,
      rows: 1,
    });

    const rows = await repository.find();

    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      code: "01x01ye",
      lattice: "e",
      repeats: 1,
    });
    await expect(
      storedAttributes(database.dataSource, "01x01ye"),
    ).resolves.toMatchObject({
      forkCount: 1,
    });
    await expect(
      storedAttributes(database.dataSource, "01x01ye"),
    ).resolves.not.toHaveProperty("crossCount");
  });

  it("draws a Code twice when an attribute has a link", async () => {
    expect.hasAssertions();

    const attributesService = database.module.get(AttributesService, {
      strict: false,
    });
    const metadata = attributesService.metadata();
    const spy = vi
      .spyOn(attributesService, "metadata")
      .mockReturnValue(
        metadata.map((entry) =>
          entry.key === "forkCount"
            ? { ...entry, link: "https://example.com/fork" }
            : entry,
        ),
      );
    onTestFinished(() => {
      spy.mockRestore();
    });

    await command.run([], { code: WHIRL });
    await command.run([], { code: WHIRL });

    await expect(
      database.dataSource.query(
        "SELECT documentation_url AS link FROM meanderaw.characteristics WHERE key = 'forkCount'",
      ),
    ).resolves.toStrictEqual([{ link: "https://example.com/fork" }]);
  });

  const links = async (): Promise<string[]> => {
    const rows = await database.dataSource.query<{ slug: string }[]>(
      `SELECT attribute.slug FROM meanderaw.meander_attributes AS link
       INNER JOIN meanderaw.attributes AS attribute ON attribute.id = link.attribute_id
       ORDER BY attribute.slug COLLATE "C", link.meander_id`,
    );

    return rows.map(({ slug }) => slug);
  };

  it("links a drawn Code to its rows, its values and its patterns", async () => {
    await command.run([], { code: WHIRL });

    const catalog = database.module.get(AttributeCatalogService, {
      strict: false,
    });
    const { attributes, columns, rows } = database.module
      .get(DrawRecordService)
      .record(WHIRL);
    const expected = catalog.toSlugs({ attributes, columns, rows });
    const held = await links();

    expect(held).toStrictEqual(expect.arrayContaining(expected));
    expect(held).toStrictEqual(
      expect.arrayContaining(["columns-4", "rows-3", "whirl"]),
    );
  });

  it("links a Code filed wider than its unit to both widths", async () => {
    await command.run([], { code: "04x01y3c3c" });

    const held = await links();

    expect(held).toStrictEqual(
      expect.arrayContaining(["columns-4", "reducible", "unit-columns-2"]),
    );
    expect(held).not.toContain("columns-2");
    expect(held).not.toContain("unit-columns-4");
    // Density divides by the unit's points, not the filed drawing's.
    const { attributes } = database.module
      .get(DrawRecordService)
      .record("04x01y3c3c");
    expect(held).toContain(
      `density-${String(attributes["density"]).replace(".", "-")}`,
    );
    expect(attributes["density"]).toBe(
      Number(attributes["inkPointCount"]) /
        (1 * Number(attributes["unitColumns"])),
    );
  });

  it("changes nothing when the same Code is drawn again", async () => {
    await command.run([], { code: WHIRL });
    const before = await snapshot(database.dataSource);

    await command.run([], { code: WHIRL });

    await expect(snapshot(database.dataSource)).resolves.toStrictEqual(before);
    await expect(repository.find()).resolves.toHaveLength(1);
  });

  it("drops the values only a cleared meander held", async () => {
    await command.run([], { code: WHIRL });
    await database.module.get(MeanderawDatabaseService).clear();

    await command.run([], { code: "01x01ye" });

    await expect(
      database.dataSource.query(
        `SELECT slug FROM meanderaw.attributes AS attribute
         WHERE attribute.value IS NOT NULL AND NOT EXISTS
          (SELECT 1 FROM meanderaw.meander_attributes WHERE attribute_id = attribute.id)
         ORDER BY slug`,
      ),
    ).resolves.toStrictEqual([]);
  });

  it("leaves nothing behind when it fails midway", async () => {
    await command.run([], { code: "01x01ye" });
    const state = async (): Promise<unknown[]> => [
      await snapshot(database.dataSource),
      await database.dataSource.query(
        "SELECT count(*) FROM meanderaw.meander_characteristics",
      ),
    ];
    const before = await state();
    const writer = database.module.get(DrawWriteService, { strict: false });
    vi.spyOn(writer, "dropUnusedValues").mockRejectedValueOnce(
      new Error("💥 midway"),
    );

    await expect(command.run([], { code: WHIRL })).rejects.toThrow("💥 midway");

    await expect(state()).resolves.toStrictEqual(before);
  });

  it("refuses a --code drawing missing --columns", async () => {
    await expect(
      command.run([], {
        code: "0",
        rows: 2,
      }),
    ).rejects.toThrow(/needs both --rows and --columns/);

    await expect(repository.find()).resolves.toHaveLength(0);
  });

  it("refuses a --code drawing missing --rows", async () => {
    await expect(
      command.run([], {
        code: "0",
        columns: 1,
      }),
    ).rejects.toThrow(/needs both --rows and --columns/);

    await expect(repository.find()).resolves.toHaveLength(0);
  });

  it("passes --code through parseCode unchanged", () => {
    expect(command.parseCode("3c9a")).toBe("3c9a");
  });

  it("parses --columns as an integer", () => {
    expect(command.parseColumns("2")).toBe(2);
  });
});
