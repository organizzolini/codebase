import "reflect-metadata";
import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  DataSource,
  LEXICO_DATABASE_MIGRATIONS,
  LexicoDatabaseModule,
  LibrarySource,
} from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";
import { startPostgresContainer } from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";

import { LibrarySourcesModule } from "./library-sources.module";
import { LibrarySourcesService } from "./library-sources.service";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Paths that a collation of words would order differently from bytes. */
const PATHS = ["a/b.xml", "a-b.xml", "B.xml", "a.xml", "ä.xml"];

describe(LibrarySourcesService, { timeout: 60_000 }, () => {
  let ingestionRunService: IngestionRunService;

  let container: StartedPostgresContainer;
  let application: TestingModule;
  let service: LibrarySourcesService;

  beforeAll(async () => {
    ({ instance: ingestionRunService } =
      await buildTestingModule(IngestionRunService));

    container = await startPostgresContainer({
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: "lexico",
    });
    for (const [name, value] of Object.entries(container.environment)) {
      vi.stubEnv(name, value);
    }
    application = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
        LexicoDatabaseModule,
        LoggerModule,
        LibrarySourcesModule,
      ],
    }).compile();
    service = application.get(LibrarySourcesService, { strict: false });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await application
      .get(DataSource, { strict: false })
      .query("DELETE FROM lexico.library_sources");
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await application.close();
    await container.stop();
  });

  it("lists one source in byte order, as ranges are read", async () => {
    for (const path of PATHS) await service.save("perseus", path, path);
    await service.save("latin-library", "index.html", "other");

    const listed = await service.listPaths("perseus");

    expect(listed).toStrictEqual([
      "B.xml",
      "a-b.xml",
      "a.xml",
      "a/b.xml",
      "ä.xml",
    ]);
    expect(
      ingestionRunService.selectRange(PATHS, (path) => path, {}),
    ).toStrictEqual(listed);
  });

  it("finds a stored file, or nothing", async () => {
    await service.save("perseus", "a.xml", "cano");

    await expect(service.findContent("perseus", "a.xml")).resolves.toBe("cano");
    await expect(
      service.findContent("latin-library", "a.xml"),
    ).resolves.toBeNull();
  });

  it("reads a listed file, and fails on one that is not stored", async () => {
    await service.save("perseus", "a.xml", "cano");

    await expect(service.readContent("perseus", "a.xml")).resolves.toBe("cano");
    await expect(service.readContent("perseus", "b.xml")).rejects.toThrow(
      "No stored file b.xml of perseus",
    );
  });

  it("leaves a row alone when its file has not changed", async () => {
    const stored = async (): Promise<LibrarySource> =>
      await application
        .get(DataSource, { strict: false })
        .getRepository(LibrarySource)
        .findOneByOrFail({ path: "a.xml" });
    await service.save("perseus", "a.xml", "cano");
    const first = await stored();

    await service.save("perseus", "a.xml", "ca\u0000no");

    await expect(stored()).resolves.toStrictEqual(first);
  });
});
