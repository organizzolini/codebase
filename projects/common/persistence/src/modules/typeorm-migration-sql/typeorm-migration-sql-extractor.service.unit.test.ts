import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TypeormMigrationSqlExtractorService } from "./typeorm-migration-sql-extractor.service";

import type { LoggerService } from "@codebase/observability";

const RAW = `CREATE TABLE "alpha" ("id" integer NOT NULL, "name" text DEFAULT 'It''s ON');

ALTER TABLE "alpha" ADD CONSTRAINT "pk" PRIMARY KEY ("id");
`;

const FORMATTED = `create table alpha (
    id integer not null,
    name text default 'It''s ON'
);
alter table alpha add constraint pk primary key (id);`;

describe(TypeormMigrationSqlExtractorService, () => {
  let service: TypeormMigrationSqlExtractorService;
  let logger: LoggerService;

  let originalCwd = "";

  async function writeMigrationFile(options: {
    directory: string;
    downSql: string[];
    fileName: string;
    upSql: string[];
  }): Promise<void> {
    const migrationFilePath = path.join(options.directory, options.fileName);
    await writeFile(
      migrationFilePath,
      [
        `export class Migration${options.fileName.replaceAll(/\D/gu, "")} {`,
        "  public async up(queryRunner: { query: (sql: string) => Promise<void> }): Promise<void> {",
        ...options.upSql.map((sql) => `    await queryRunner.query("${sql}");`),
        "  }",
        "  public async down(queryRunner: { query: (sql: string) => Promise<void> }): Promise<void> {",
        ...options.downSql.map(
          (sql) => `    await queryRunner.query("${sql}");`,
        ),
        "  }",
        "}",
      ].join("\n"),
      "utf8",
    );
  }

  beforeAll(async () => {
    const built = await buildTestingModule(TypeormMigrationSqlExtractorService);

    service = built.instance;
  });

  beforeEach(() => {
    originalCwd = process.cwd();
    logger = createMock<LoggerService>();
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.chdir(originalCwd);
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      TypeormMigrationSqlExtractorService,
    );

    expect(instance).toBeInstanceOf(TypeormMigrationSqlExtractorService);
  });

  it("writes extracted sql files for an explicitly selected migration", async () => {
    const migrationsDirectory = createTemporaryDirectory(
      "typeorm-sql-extractor",
    );
    await writeMigrationFile({
      directory: migrationsDirectory,
      downSql: ["DROP TABLE alpha"],
      fileName: "1791255787877-migration.ts",
      upSql: ["CREATE TABLE alpha (id int)"],
    });

    const result = await service.synchronize({
      logger,
      mode: "write",
      options: {
        directory: migrationsDirectory,
        migration: "1791255787877-migration.ts",
      },
    });

    const upSql = await readFile(
      path.join(migrationsDirectory, "1791255787877-migration-up.sql"),
      "utf8",
    );
    const downSql = await readFile(
      path.join(migrationsDirectory, "1791255787877-migration-down.sql"),
      "utf8",
    );

    expect(result).toBe(true);
    expect(upSql).toBe("CREATE TABLE alpha (id int);\n");
    expect(downSql).toBe("DROP TABLE alpha;\n");
  });

  it("reports false in check mode when extracted sql files are out of sync", async () => {
    const migrationsDirectory = createTemporaryDirectory(
      "typeorm-sql-extractor",
    );
    await writeMigrationFile({
      directory: migrationsDirectory,
      downSql: ["DROP TABLE alpha"],
      fileName: "1791255787877-migration.ts",
      upSql: ["CREATE TABLE alpha (id int)"],
    });
    await writeFile(
      path.join(migrationsDirectory, "1791255787877-migration-up.sql"),
      "stale sql;\n",
      "utf8",
    );
    await writeFile(
      path.join(migrationsDirectory, "1791255787877-migration-down.sql"),
      "stale sql;\n",
      "utf8",
    );

    const result = await service.synchronize({
      logger,
      mode: "check",
      options: {
        directory: migrationsDirectory,
        migration: "1791255787877-migration.ts",
      },
    });

    expect(result).toBe(false);
    expect(logger.info).toHaveBeenCalledWith(
      "🧾 Detected out-of-sync migration SQL files",
      undefined,
      expect.any(Object),
    );
  });

  it("returns true in check mode when extracted sql files are already in sync", async () => {
    const migrationsDirectory = createTemporaryDirectory(
      "typeorm-sql-extractor",
    );
    await writeMigrationFile({
      directory: migrationsDirectory,
      downSql: ["DROP TABLE alpha"],
      fileName: "1791255787877-migration.ts",
      upSql: ["CREATE TABLE alpha (id int)"],
    });

    await service.synchronize({
      logger,
      mode: "write",
      options: {
        directory: migrationsDirectory,
        migration: "1791255787877-migration.ts",
      },
    });

    const result = await service.synchronize({
      logger,
      mode: "check",
      options: {
        directory: migrationsDirectory,
        migration: "1791255787877-migration.ts",
      },
    });

    expect(result).toBe(true);
    expect(logger.info).toHaveBeenCalledWith(
      "🧾 Verified TypeORM migration SQL extraction",
    );
  });

  it("accepts lint-fixed and formatted sql files in check mode", async () => {
    const directory = createTemporaryDirectory("typeorm-sql-extractor");
    await writeMigrationFile({
      directory,
      downSql: [String.raw`DROP TABLE \"alpha\"`],
      fileName: "1791255787877-migration.ts",
      upSql: [String.raw`CREATE TABLE \"alpha\" (\"id\" integer NOT NULL)`],
    });
    await writeFile(
      path.join(directory, "1791255787877-migration-up.sql"),
      "create table alpha (\n    id integer not null\n);\n",
      "utf8",
    );
    await writeFile(
      path.join(directory, "1791255787877-migration-down.sql"),
      "drop table alpha;\n",
      "utf8",
    );

    const result = await service.synchronize({
      logger,
      mode: "check",
      options: { directory, migration: "1791255787877-migration.ts" },
    });

    expect(result).toBe(true);
  });

  it("rejects a formatted sql file whose identifier drifted", async () => {
    const directory = createTemporaryDirectory("typeorm-sql-extractor");
    await writeMigrationFile({
      directory,
      downSql: ["DROP TABLE alpha"],
      fileName: "1791255787877-migration.ts",
      upSql: ["CREATE TABLE alpha (id int)"],
    });
    await writeFile(
      path.join(directory, "1791255787877-migration-up.sql"),
      "create table alpha (\n    ident int\n);\n",
      "utf8",
    );
    await writeFile(
      path.join(directory, "1791255787877-migration-down.sql"),
      "drop table alpha;\n",
      "utf8",
    );

    const result = await service.synchronize({
      logger,
      mode: "check",
      options: { directory, migration: "1791255787877-migration.ts" },
    });

    expect(result).toBe(false);
  });

  it("processes every migration when selection is all", async () => {
    const migrationsDirectory = createTemporaryDirectory(
      "typeorm-sql-extractor",
    );
    await writeMigrationFile({
      directory: migrationsDirectory,
      downSql: ["DROP TABLE alpha"],
      fileName: "1791255787877-migration.ts",
      upSql: ["CREATE TABLE alpha (id int)"],
    });
    await writeMigrationFile({
      directory: migrationsDirectory,
      downSql: ["DROP TABLE beta"],
      fileName: "1791255787878-migration.ts",
      upSql: ["CREATE TABLE beta (id int)"],
    });

    const result = await service.synchronize({
      logger,
      mode: "write",
      options: {
        directory: migrationsDirectory,
        selection: "all",
      },
    });

    const latestUp = await readFile(
      path.join(migrationsDirectory, "1791255787878-migration-up.sql"),
      "utf8",
    );
    const firstUp = await readFile(
      path.join(migrationsDirectory, "1791255787877-migration-up.sql"),
      "utf8",
    );

    expect(result).toBe(true);
    expect(firstUp).toContain("CREATE TABLE alpha");
    expect(latestUp).toContain("CREATE TABLE beta");
  });

  it("processes only the latest migration when selection is omitted", async () => {
    const migrationsDirectory = createTemporaryDirectory(
      "typeorm-sql-extractor",
    );
    await writeMigrationFile({
      directory: migrationsDirectory,
      downSql: ["DROP TABLE alpha"],
      fileName: "1791255787877-migration.ts",
      upSql: ["CREATE TABLE alpha (id int)"],
    });
    await writeMigrationFile({
      directory: migrationsDirectory,
      downSql: ["DROP TABLE beta"],
      fileName: "1791255787878-migration.ts",
      upSql: ["CREATE TABLE beta (id int)"],
    });

    const result = await service.synchronize({
      logger,
      mode: "write",
      options: { directory: migrationsDirectory },
    });

    const firstMigrationUpPath = path.join(
      migrationsDirectory,
      "1791255787877-migration-up.sql",
    );
    const latestMigrationUpPath = path.join(
      migrationsDirectory,
      "1791255787878-migration-up.sql",
    );

    expect(result).toBe(true);
    await expect(readFile(firstMigrationUpPath, "utf8")).rejects.toThrow(
      "ENOENT",
    );
    await expect(readFile(latestMigrationUpPath, "utf8")).resolves.toContain(
      "CREATE TABLE beta",
    );
  });

  it("warns and skips unsupported template-expression queries", async () => {
    const migrationsDirectory = createTemporaryDirectory(
      "typeorm-sql-extractor",
    );
    await writeFile(
      path.join(migrationsDirectory, "1791255787877-migration.ts"),
      [
        "const table = 'alpha';",
        "export class Migration1791255787877 {",
        "  public async up(queryRunner: { query: (sql: string) => Promise<void> }): Promise<void> {",
        "    await queryRunner.query(`CREATE TABLE ${table} (id int)`);",
        "  }",
        "  public async down(queryRunner: { query: (sql: string) => Promise<void> }): Promise<void> {",
        '    await queryRunner.query("DROP TABLE alpha");',
        "  }",
        "}",
      ].join("\n"),
      "utf8",
    );

    const result = await service.synchronize({
      logger,
      mode: "write",
      options: {
        directory: migrationsDirectory,
        migration: "1791255787877-migration.ts",
      },
    });

    const upSql = await readFile(
      path.join(migrationsDirectory, "1791255787877-migration-up.sql"),
      "utf8",
    );

    expect(result).toBe(true);
    expect(upSql).toBe("");
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining(
        "Skipping query template literal with expressions",
      ),
    );
  });

  it("extracts only literal query calls and accepts an absolute migration path", async () => {
    const directory = createTemporaryDirectory("typeorm-sql-extractor");
    const migrationPath = path.join(directory, "1791255787877-migration.ts");
    await writeFile(
      migrationPath,
      [
        "export class Migration1791255787877 {",
        "  public async up(queryRunner: any, sql: string): Promise<void> {",
        "    await queryRunner.run('ignored');",
        "    await queryRunner.query();",
        "    await queryRunner.query(sql);",
        "    await queryRunner.query('   ');",
        "    await queryRunner.query(`CREATE TABLE beta (id int)`);",
        "    await queryRunner.query('DROP TABLE gamma;');",
        "  }",
        "  public async down(): Promise<void> {}",
        "}",
      ].join("\n"),
      "utf8",
    );

    const result = await service.synchronize({
      logger,
      mode: "write",
      options: { directory, migration: migrationPath },
    });
    const upSql = await readFile(
      path.join(directory, "1791255787877-migration-up.sql"),
      "utf8",
    );

    expect(result).toBe(true);
    expect(upSql).toBe("CREATE TABLE beta (id int);\n\nDROP TABLE gamma;\n");
  });

  it("returns false when migration directory has no migration files", async () => {
    const emptyDirectory = createTemporaryDirectory("typeorm-sql-empty");

    const result = await service.synchronize({
      logger,
      mode: "check",
      options: { directory: emptyDirectory },
    });

    expect(result).toBe(false);
    expect(logger.error).toHaveBeenCalledWith(
      "💥 Failed synchronizing extracted TypeORM migration SQL",
      expect.stringContaining("No migration files found"),
    );
  });

  it("returns false when migration path points to a directory", async () => {
    const migrationsDirectory = createTemporaryDirectory(
      "typeorm-sql-extractor",
    );
    const migrationDirectoryPath = path.join(
      migrationsDirectory,
      "1791255787877-migration.ts",
    );
    await mkdir(migrationDirectoryPath, { recursive: true });

    const result = await service.synchronize({
      logger,
      mode: "check",
      options: {
        directory: migrationsDirectory,
        migration: "1791255787877-migration.ts",
      },
    });

    expect(result).toBe(false);
    expect(logger.error).toHaveBeenCalledWith(
      "💥 Failed synchronizing extracted TypeORM migration SQL",
      expect.stringContaining("is not a migration file"),
    );
  });

  it("extracts statements even when class includes non-method members", async () => {
    const migrationsDirectory = createTemporaryDirectory(
      "typeorm-sql-extractor",
    );
    await writeFile(
      path.join(migrationsDirectory, "1791255787877-migration.ts"),
      [
        "export class Migration1791255787877 {",
        "  private readonly metadata = 'skip';",
        "  public helper(): void {}",
        "  public async up(queryRunner: { query: (sql: string) => Promise<void> }): Promise<void> {",
        "    await queryRunner.query(`CREATE TABLE alpha (id int)`);",
        "  }",
        "  public async down(queryRunner: { query: (sql: string) => Promise<void> }): Promise<void> {",
        "    await queryRunner.query('DROP TABLE alpha');",
        "  }",
        "}",
      ].join("\n"),
      "utf8",
    );

    const result = await service.synchronize({
      logger,
      mode: "write",
      options: {
        directory: migrationsDirectory,
        migration: "1791255787877-migration.ts",
      },
    });

    const upSql = await readFile(
      path.join(migrationsDirectory, "1791255787877-migration-up.sql"),
      "utf8",
    );

    expect(result).toBe(true);
    expect(upSql).toBe("CREATE TABLE alpha (id int);\n");
  });

  it("discovers migration targets from project.json when project name is passed", async () => {
    const workspaceRoot = createTemporaryDirectory("typeorm-sql-workspace");
    const projectRoot = path.join(workspaceRoot, "projects", "alpha");
    const migrationsDirectory = path.join(projectRoot, "migrations");
    await mkdir(migrationsDirectory, { recursive: true });
    await writeFile(
      path.join(projectRoot, "project.json"),
      JSON.stringify(
        {
          name: "alpha",
          targets: {
            migration: { options: { module: "src/modules/database" } },
          },
        },
        null,
        2,
      ),
      "utf8",
    );
    process.chdir(workspaceRoot);

    const targets = await service.targets({ project: "alpha" });

    expect(targets).toHaveLength(1);
    expect(targets[0]?.projectName).toBe("alpha");
    expect(targets[0]?.migrationsDirectory.endsWith(migrationsDirectory)).toBe(
      true,
    );
  });

  it("skips projects with no name or no migration target", async () => {
    const workspaceRoot = createTemporaryDirectory("typeorm-sql-workspace");
    const projects = {
      alpha: { name: "alpha", targets: { migration: {} } },
      beta: { name: "beta", targets: {} },
      gamma: { targets: { migration: {} } },
    };
    for (const [folder, manifest] of Object.entries(projects)) {
      const projectRoot = path.join(workspaceRoot, "projects", folder);
      await mkdir(projectRoot, { recursive: true });
      await writeFile(
        path.join(projectRoot, "project.json"),
        JSON.stringify(manifest),
        "utf8",
      );
    }
    process.chdir(workspaceRoot);

    const targets = await service.targets({});

    expect(targets.map(({ projectName }) => projectName)).toStrictEqual([
      "alpha",
    ]);
  });

  it("finds a migration project nested one folder under a domain folder", async () => {
    const workspaceRoot = createTemporaryDirectory("typeorm-sql-workspace");
    const projectRoot = path.join(workspaceRoot, "projects", "domain", "alpha");
    await mkdir(projectRoot, { recursive: true });
    await mkdir(path.join(workspaceRoot, "projects", "domain", "notes"));
    await writeFile(
      path.join(projectRoot, "project.json"),
      JSON.stringify({ name: "alpha", targets: { migration: {} } }),
      "utf8",
    );
    process.chdir(workspaceRoot);

    const targets = await service.targets({});

    expect(targets).toStrictEqual([
      {
        migrationsDirectory: path.join(projectRoot, "migrations"),
        projectName: "alpha",
      },
    ]);
  });

  it("throws when project filter does not match a migration-enabled project", async () => {
    const workspaceRoot = createTemporaryDirectory("typeorm-sql-workspace");
    const projectRoot = path.join(workspaceRoot, "projects", "alpha");
    await mkdir(projectRoot, { recursive: true });
    await writeFile(
      path.join(projectRoot, "project.json"),
      JSON.stringify(
        {
          name: "alpha",
          targets: {
            migration: { options: { module: "src/modules/database" } },
          },
        },
        null,
        2,
      ),
      "utf8",
    );
    process.chdir(workspaceRoot);

    await expect(service.targets({ project: "missing" })).rejects.toThrow(
      'No project named "missing" has a migration target.',
    );
  });

  it("reads the migrations folder at the project root", async () => {
    const workspaceRoot = createTemporaryDirectory("typeorm-sql-workspace");
    const projectRoot = path.join(workspaceRoot, "projects", "alpha");
    const migrationsDirectory = path.join(projectRoot, "migrations");
    await mkdir(migrationsDirectory, { recursive: true });
    await writeMigrationFile({
      directory: migrationsDirectory,
      downSql: ["DROP TABLE alpha"],
      fileName: "1791255787877-migration.ts",
      upSql: ["CREATE TABLE alpha (id int)"],
    });
    process.chdir(workspaceRoot);

    const result = await service.synchronize({
      logger,
      mode: "write",
      options: {
        migration: "1791255787877-migration.ts",
        projectRoot,
      },
    });

    expect(result).toBe(true);
    expect(logger.info).toHaveBeenCalledWith(
      "🧾 Wrote extracted SQL files",
      undefined,
      expect.objectContaining({ projectName: "alpha" }),
    );
  });

  it("returns false when latest selection runs with no migration files", async () => {
    const migrationsDirectory = createTemporaryDirectory("typeorm-empty");

    const result = await service.synchronize({
      logger,
      mode: "check",
      options: {
        directory: migrationsDirectory,
        selection: "latest",
      },
    });

    expect(result).toBe(false);
    expect(logger.error).toHaveBeenCalledWith(
      "💥 Failed synchronizing extracted TypeORM migration SQL",
      expect.stringContaining(
        `No migration files found in ${migrationsDirectory}.`,
      ),
    );
  });

  it("stringifies non-error failures caught during synchronization", async () => {
    vi.spyOn(service, "targets").mockRejectedValueOnce("boom");

    const result = await service.synchronize({
      logger,
      mode: "check",
      options: {},
    });

    expect(result).toBe(false);
    expect(logger.error).toHaveBeenCalledWith(
      "💥 Failed synchronizing extracted TypeORM migration SQL",
      "boom",
    );
  });

  describe("normalizeSql", () => {
    it("compares raw and formatted renderings of the same SQL as equal", () => {
      expect(service.normalizeSql(FORMATTED)).toBe(service.normalizeSql(RAW));
    });

    it("tells apart a changed identifier", () => {
      expect(service.normalizeSql(RAW.replace('"name"', '"title"'))).not.toBe(
        service.normalizeSql(FORMATTED),
      );
    });

    it("tells apart a changed literal's text or case", () => {
      expect(service.normalizeSql(RAW.replace("ON", "OFF"))).not.toBe(
        service.normalizeSql(FORMATTED),
      );
      expect(service.normalizeSql(RAW.replace("ON", "on"))).not.toBe(
        service.normalizeSql(FORMATTED),
      );
    });

    it("keeps whitespace and punctuation inside literals", () => {
      expect(service.normalizeSql("select 'a  ( b ) ;';")).toBe(
        "select 'a  ( b ) ;'",
      );
    });

    it("tells apart missing, extra, and reordered statements", () => {
      expect(service.normalizeSql("select 1; select 2;")).not.toBe(
        service.normalizeSql("select 1;"),
      );
      expect(service.normalizeSql("select 1;")).not.toBe(
        service.normalizeSql("select 1; select 1;"),
      );
      expect(service.normalizeSql("select 1; select 2;")).not.toBe(
        service.normalizeSql("select 2; select 1;"),
      );
    });

    it("normalizes empty SQL to an empty string", () => {
      expect(service.normalizeSql("\n")).toBe("");
    });
  });
});
