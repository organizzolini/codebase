import fs from "node:fs";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";

import { startPostgresContainer } from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.utilities";
import { PostgresqlNormalizationCatalogService } from "../../../../src/modules/postgresql/modules/postgresql-normalization/modules/postgresql-normalization-catalog/postgresql-normalization-catalog.service";
import { PostgresqlNormalizationQueryService } from "../../../../src/modules/postgresql/modules/postgresql-normalization/modules/postgresql-normalization-query/postgresql-normalization-query.service";
import { PostgresqlNormalizationReportService } from "../../../../src/modules/postgresql/modules/postgresql-normalization/modules/postgresql-normalization-report/postgresql-normalization-report.service";
import { runCliCommandLine } from "../../../command-line-runner";
import {
  connectDataSource,
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  postgresUri,
} from "../../../fixtures/fixture-persistence";

import {
  FIXTURE_VALUE,
  NORMALIZATION_FIXTURES_SQL,
} from "./normalization-fixtures.constants";

import type { PostgresQuery } from "../../../../src/modules/postgresql-utilities/postgresql-utilities.types";
import type { StartedPostgresContainer } from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.types";
import type { DataSource } from "typeorm";

/** Needs percent-encoding in a URI. */
const READER_PASSWORD = "p@ss/word";

/** Each table's findings, as `kind columns grade`; others give none. */
const FINDINGS = {
  "shop.addresses": ["dependency Zip Code -> city observed"],
  "shop.boxes": [
    "derived-column area declared",
    "derived-column weight suspected",
  ],
  "shop.contacts": [
    "repeated-group phone_1+phone_2 suspected",
    "repeated-group settings suspected",
  ],
  "shop.courses": ["independent-lists teacher observed"],
  "shop.deliveries": ["dependency zip -> town near"],
  "shop.invoices": ["copied-parent-column currency observed"],
  "shop.keyless": ["dependency zip -> city observed"],
  "shop.order_lines": ["dependency product -> product_name observed"],
  "shop.people": ["shortcut-foreign-key home_country_id observed"],
  "shop.posts": ["stored-total comment_count observed"],
  "shop.sales": ["copied-parent-column price near"],
  "shop.tags_closure": ["derived-column id_ancestor declared"],
};

describe("postgresql-normalization", () => {
  const reports = vi.spyOn(
    PostgresqlNormalizationReportService.prototype,
    "renderText",
  );
  let container: StartedPostgresContainer;
  let owner: DataSource;
  let readerUri: string;

  /** Runs the command on `shop` as a login that only reads. */
  const runNormalization = async (
    ...argv: readonly string[]
  ): ReturnType<typeof runCliCommandLine> =>
    runCliCommandLine({
      argv: [
        "postgresql-normalization",
        "--source-uri",
        readerUri,
        "--schema",
        "shop",
        ...argv,
      ],
    });

  /** The findings of the last report, by table. */
  const summarize = (): Record<string, string[]> =>
    Object.fromEntries(
      (reports.mock.lastCall?.[0].tables ?? [])
        .filter(({ findings }) => findings.length > 0)
        .map(({ findings, name }) => [
          name,
          findings.map(({ candidate, grade }) => {
            if (candidate.kind === "dependency") {
              return `dependency ${candidate.determinant.join("+")} -> ${candidate.dependents.join("+")} ${grade}`;
            }
            if (candidate.kind === "independent-lists") {
              return `independent-lists ${candidate.determinant.join("+")} ${grade}`;
            }
            const columns =
              "columns" in candidate ? candidate.columns : [candidate.column];
            return `${candidate.kind} ${columns.join("+")} ${grade}`;
          }),
        ]),
    );

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [],
      project: "fixture",
    });
    owner = await connectDataSource(container.connection);
    await owner.query(NORMALIZATION_FIXTURES_SQL);
    const admin = await connectDataSource({
      ...container.connection,
      password: container.admin.password,
      username: container.admin.username,
    });
    await admin.query(
      `CREATE ROLE fixture_reader LOGIN PASSWORD '${READER_PASSWORD}';
       GRANT USAGE ON SCHEMA shop, other TO fixture_reader;
       GRANT SELECT ON ALL TABLES IN SCHEMA shop, other TO fixture_reader;
       REVOKE SELECT ON shop.salaries FROM fixture_reader`,
    );
    await admin.destroy();
    readerUri = postgresUri({
      ...container.connection,
      password: READER_PASSWORD,
      username: "fixture_reader",
    });
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await owner.destroy();
    await container.stop();
  }, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);

  it(
    "reports one finding per fixture and none for clean tables, and exits 0",
    async () => {
      expect.hasAssertions();

      const { exitCode, stdout } = await runNormalization();

      expect(exitCode).toBe(0);
      expect(summarize()).toStrictEqual(FINDINGS);
      expect(stdout).toContain(
        "`shop.cities`: no violation found up to 4NF. Repeated cells: none.",
      );
      expect(stdout).toContain(
        "`shop.order_lines`: no violation found up to 1NF.",
      );
      expect(stdout).toContain(
        "`shop.empties`: not judged, it holds no rows. Repeated cells: not tested.",
      );
      expect(stdout).toContain(
        "`shop.keyless`: not judged, it has no unique key.",
      );
      expect(stdout.split("Not tested\n")[1])
        .toBe(`- a materialized view: \`shop.city_counts\`
- a type that Postgres cannot compare: \`shop.places\` (\`spot\`)
- a view: \`shop.city_names\`
- it holds no rows: \`shop.empties\`
- the login may not read all of it: \`shop.salaries\`
`);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "writes both files, and keeps rows and the password out of all output",
    async () => {
      expect.hasAssertions();

      const directory = createTemporaryDirectory("fixture-normalization");
      const json = path.join(directory, "normalization.json");
      const markdown = path.join(directory, "normalization.md");

      const { exitCode, logs, stderr, stdout } = await runNormalization(
        "--output-json",
        json,
        "--output-markdown",
        markdown,
      );
      const output = [
        stdout,
        stderr,
        ...logs,
        fs.readFileSync(json, "utf8"),
        fs.readFileSync(markdown, "utf8"),
      ].join("\n");

      expect(exitCode).toBe(0);
      expect(output).toContain("# Normalization");
      expect(output).not.toContain(FIXTURE_VALUE);
      expect(output).not.toContain(READER_PASSWORD);
      expect(output).not.toContain(encodeURIComponent(READER_PASSWORD));
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "records a report, and raises what is new or gone since, without rows",
    async () => {
      expect.hasAssertions();

      const directory = createTemporaryDirectory("fixture-normalization");
      const files = ["comparison.md", "normalization.json", "normalization.md"];
      const [comparison, json, markdown] = files.map((name) =>
        path.join(directory, name),
      );
      /** What is recorded, and when it was last written. */
      const readRecord = (): unknown[] =>
        files.slice(1).map((name) => {
          const file = path.join(directory, name);

          return [fs.readFileSync(file, "utf8"), fs.statSync(file).mtimeMs];
        });
      const record = [`--output-json=${json}`, `--output-markdown=${markdown}`];
      const check = [...record, "--check", `--output-comparison=${comparison}`];
      /** The headings of the section and the tables in each part. */
      const readHeadings = (): string[] =>
        fs
          .readFileSync(path.join(directory, "comparison.md"), "utf8")
          .split("\n")
          .filter((line) => line.startsWith("#"));

      await runNormalization(...record, "--write");
      const recorded = readRecord();
      const again = await runNormalization(...record, "--write");

      expect(again.stderr).toContain("is up to date");
      expect(readRecord()).toStrictEqual(recorded);

      const same = await runNormalization(...check);

      expect(same.exitCode).toBe(0);
      expect(same.stdout).toContain("Nothing is new or gone");
      expect(readHeadings()).toStrictEqual([]);

      await owner.query(
        `CREATE TABLE shop.stores (id integer PRIMARY KEY, zip text, city text, tags text[]);
         INSERT INTO shop.stores SELECT id, "Zip Code", city FROM shop.addresses;
         GRANT SELECT ON shop.stores TO fixture_reader;
         UPDATE shop.addresses SET city = 'zqx moved ' || id % 11`,
      );
      try {
        const changed = await runNormalization(...check);

        expect(changed.exitCode).toBe(0);
        expect(readHeadings()).toStrictEqual([
          "## Repeated facts",
          "### New",
          "#### `shop.stores`",
          "### Gone",
          "#### `shop.addresses`",
        ]);
        expect(changed.stdout).toContain("### Gone");
        expect(changed.stdout).not.toContain(FIXTURE_VALUE);

        const unread = await runNormalization(...check, "--schema-only");

        // Nothing is proven gone, and only the array of a table not recorded is new.
        expect(unread.stdout).not.toContain("→");
        expect(readHeadings()).toStrictEqual([
          "## Repeated facts",
          "### New",
          "#### `shop.stores`",
        ]);
        expect(readRecord()).toStrictEqual(recorded);
      } finally {
        await owner.query(
          `UPDATE shop.addresses AS a SET city = s.city FROM shop.stores AS s WHERE s.id = a.id;
           DROP TABLE shop.stores`,
        );
      }
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "calls nothing gone that the rows do not contradict",
    async () => {
      expect.hasAssertions();

      const record = `--output-json=${path.join(
        createTemporaryDirectory("fixture-normalization"),
        "normalization.json",
      )}`;
      await owner.query(
        `CREATE TABLE shop.covered (id integer PRIMARY KEY, a integer, b integer, c integer);
         INSERT INTO shop.covered SELECT i, i % 5, i / 5 % 5, (i % 5 = i / 5 % 5)::integer FROM generate_series(1, 300) AS i;
         CREATE TABLE shop.retyped (id integer PRIMARY KEY, moment text, label text);
         INSERT INTO shop.retyped SELECT i, '2026-01-' || 10 + i % 20, 'zqx ' || i % 20 % 9 FROM generate_series(1, 300) AS i;
         CREATE TABLE shop.spread (id integer PRIMARY KEY, zip integer, city integer);
         INSERT INTO shop.spread SELECT i, i % 30, i % 30 % 9 FROM generate_series(1, 300) AS i;
         GRANT SELECT ON shop.covered, shop.retyped, shop.spread TO fixture_reader`,
      );
      try {
        await runNormalization(record, "--write");

        expect(summarize()).toMatchObject({
          "shop.covered": ["dependency a+b -> c observed"],
          "shop.retyped": ["dependency moment -> label observed"],
          "shop.spread": ["dependency zip -> city observed"],
        });

        // A smaller rule, a type never tried, and too few repeated values.
        await owner.query(
          `UPDATE shop.covered SET c = a % 2;
           ALTER TABLE shop.retyped ALTER COLUMN moment TYPE timestamp USING moment::timestamp;
           INSERT INTO shop.spread SELECT i, i, i % 9 FROM generate_series(301, 700) AS i`,
        );
        const { stdout } = await runNormalization(record, "--check");

        expect(summarize()).toMatchObject({
          "shop.covered": ["dependency a -> c observed"],
        });
        expect(summarize()).not.toHaveProperty(["shop.retyped"]);
        expect(summarize()).not.toHaveProperty(["shop.spread"]);
        expect(
          stdout.split("\n").filter((line) => /^###? |^####/u.test(line)),
        ).toStrictEqual([
          "## Repeated facts",
          "### New",
          "#### `shop.covered`",
        ]);
        expect(stdout).not.toContain("too few repeated values");
      } finally {
        await owner.query("DROP TABLE shop.covered, shop.retyped, shop.spread");
      }
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "names no form of a table of which no dependency was decided",
    async () => {
      expect.hasAssertions();

      // Too few rows, a type that cannot be compared, no type to try, and a single column beside the key.
      await owner.query(
        `CREATE TABLE shop.few (id integer PRIMARY KEY, zip integer, city integer);
         INSERT INTO shop.few VALUES (1, 1, 1), (2, 1, 1), (3, 2, 2), (4, 2, 2);
         CREATE TABLE shop.few_json (id integer PRIMARY KEY, label integer, body json);
         INSERT INTO shop.few_json SELECT i, i, '{}' FROM generate_series(1, 300) AS i;
         CREATE TABLE shop.few_reals (id integer PRIMARY KEY, width real, height real);
         INSERT INTO shop.few_reals SELECT i, i % 9, i % 9 FROM generate_series(1, 300) AS i;
         CREATE TABLE shop.few_real (id integer PRIMARY KEY, width real);
         INSERT INTO shop.few_real SELECT i, i % 9 FROM generate_series(1, 300) AS i;
         GRANT SELECT ON shop.few, shop.few_json, shop.few_reals, shop.few_real TO fixture_reader`,
      );
      try {
        const { stdout } = await runNormalization(
          ...["few", "few_json", "few_real", "few_reals"].flatMap((table) => [
            "--table",
            table,
          ]),
        );

        expect(
          stdout.split("\n").filter((line) => line.startsWith("`shop.")),
        ).toStrictEqual([
          "`shop.few`: not judged, no dependency was decided. Repeated cells: none confirmed.",
          "`shop.few_json`: not judged, no dependency was decided. Repeated cells: none confirmed.",
          "`shop.few_real`: no violation found up to 4NF. Repeated cells: none.",
          "`shop.few_reals`: not judged, no dependency was decided. Repeated cells: none confirmed.",
        ]);
        expect(stdout).toContain(
          "- a type that Postgres cannot compare: `shop.few_json` (`body`)",
        );
      } finally {
        await owner.query(
          "DROP TABLE shop.few, shop.few_json, shop.few_reals, shop.few_real",
        );
      }
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "prints rows of near dependencies with --examples, and writes none to a file",
    async () => {
      expect.hasAssertions();

      const file = path.join(
        createTemporaryDirectory("fixture-normalization"),
        "normalization.json",
      );

      const { stderr, stdout } = await runNormalization(
        "--examples",
        "--output-json",
        file,
      );

      expect(stdout.split("\nExamples\n")[1])
        .toBe(`- shop.deliveries: zip → town
  "zqx zip 7" → "zqx town 7" (18 rows), "zqx misspelled" (1 row), null (1 row)
`);
      expect(stderr).not.toContain(FIXTURE_VALUE);
      expect(fs.readFileSync(file, "utf8")).not.toContain(FIXTURE_VALUE);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "reads no table with --schema-only, not even a locked one",
    async () => {
      expect.hasAssertions();

      const runner = owner.createQueryRunner();
      try {
        await runner.startTransaction();
        for (const table of [...Object.keys(FINDINGS), "shop.events_low"]) {
          await runner.query(`LOCK TABLE ${table} IN ACCESS EXCLUSIVE MODE`);
        }
        const { exitCode, stdout } = await runNormalization("--schema-only");

        expect(exitCode).toBe(0);
        expect(stdout).not.toContain("no violation found");
        expect(stdout).not.toContain("locked");
      } finally {
        await runner.rollbackTransaction();
        await runner.release();
      }
      const found = Object.entries(summarize());

      // Each table but those whose repeats only rows can show.
      expect(found.map(([table]) => table)).toStrictEqual([
        "shop.boxes",
        "shop.contacts",
        "shop.invoices",
        "shop.people",
        "shop.posts",
        "shop.sales",
        "shop.tags_closure",
      ]);
      expect(
        found
          .flatMap(([, findings]) => findings)
          .filter(
            (finding) =>
              !/ (?:declared|suspected)$/u.test(finding) ||
              /^(?:dependency|independent-lists) /u.test(finding),
          ),
      ).toStrictEqual([]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "skips a table locked by another session, itself or its partition, and tests the rest",
    async () => {
      expect.hasAssertions();

      const runner = owner.createQueryRunner();
      try {
        await runner.startTransaction();
        await runner.query(
          "LOCK TABLE shop.addresses, shop.events_low IN ACCESS EXCLUSIVE MODE",
        );
        const { exitCode, stdout } = await runNormalization(
          "--table",
          "addresses",
          "--table",
          "events",
          "--table",
          "shop.posts",
        );

        expect(exitCode).toBe(0);
        expect(stdout).toContain(
          "- another session kept it locked: `shop.addresses`, `shop.events`",
        );
      } finally {
        await runner.rollbackTransaction();
        await runner.release();
      }

      expect(summarize()).toStrictEqual({
        "shop.posts": FINDINGS["shop.posts"],
      });
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "counts the rows of a table never analyzed before it samples it",
    async () => {
      expect.hasAssertions();

      const { stdout } = await runNormalization(
        "--table",
        "order_lines",
        "--maximum-rows",
        "299",
      );

      expect(stdout).not.toContain("not judged, it holds no rows");
      expect(reports.mock.lastCall?.[0].tables).toStrictEqual([
        expect.objectContaining({ name: "shop.order_lines" }),
      ]);
      expect(
        reports.mock.lastCall?.[0].tables[0]?.cells,
      ).toBeGreaterThanOrEqual(300 * 4);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "holds no lock on a table once a step is over, and skips one that changes",
    async () => {
      expect.hasAssertions();

      await owner.query(
        `CREATE TABLE shop.dropped (id integer PRIMARY KEY, label text);
         CREATE TABLE shop.renamed (id integer PRIMARY KEY, label text, zone text);
         GRANT SELECT ON shop.dropped, shop.renamed TO fixture_reader`,
      );
      const { read } = PostgresqlNormalizationCatalogService.prototype;
      const { run } = PostgresqlNormalizationQueryService.prototype;
      const locked: unknown[] = [];
      const steps: string[] = [];
      /** Notes the locks that the run's own session holds after a step. */
      const noteLocks = async (
        query: PostgresQuery,
        step: string,
      ): Promise<void> => {
        steps.push(step);
        locked.push(
          ...(await query(
            `SELECT l.relation::regclass::text AS relation, l.mode, $1 AS step
             FROM pg_locks l
             JOIN pg_class c ON c.oid = l.relation
             JOIN pg_namespace n ON n.oid = c.relnamespace
             WHERE l.pid = pg_backend_pid() AND n.nspname = 'shop'`,
            [step],
          )),
        );
      };
      const catalogs = vi
        .spyOn(PostgresqlNormalizationCatalogService.prototype, "read")
        .mockImplementation(async function read_(
          this: PostgresqlNormalizationCatalogService,
          query,
          options,
        ) {
          const catalog = await read.call(this, query, options);
          await noteLocks(query, "catalog");
          await owner.query(
            `DROP TABLE IF EXISTS shop.dropped;
             DO $$ BEGIN
               ALTER TABLE shop.renamed RENAME COLUMN label TO title;
             EXCEPTION WHEN undefined_column THEN NULL;
             END $$`,
          );
          return catalog;
        });
      const queries = vi
        .spyOn(PostgresqlNormalizationQueryService.prototype, "run")
        .mockImplementation(async function run_(
          this: PostgresqlNormalizationQueryService,
          query,
          sql,
          parameters,
        ) {
          try {
            return await run.call(this, query, sql, parameters);
          } finally {
            await noteLocks(query, sql);
          }
        });

      const { exitCode, stdout } = await runNormalization("--examples");
      await runNormalization("--maximum-rows", "100");
      catalogs.mockRestore();
      queries.mockRestore();
      await owner.query("DROP TABLE shop.renamed");

      expect(exitCode).toBe(0);
      expect(stdout).toContain(
        "- it changed while the run was going on: `shop.dropped`, `shop.renamed`",
      );
      expect(locked).toStrictEqual([]);
      // Each kind of step was among those looked at.
      expect(
        [
          "catalog",
          "count(*)::float8 AS rows",
          "EXPLAIN",
          "TABLESAMPLE",
          "LIMIT 0",
          "AS excesses",
          "array_agg(dependent0",
          'shop"."comments',
        ].filter((kind) => !steps.some((step) => step.includes(kind))),
      ).toStrictEqual([]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "claims no form of a table emptied or rewritten while it was tested",
    async () => {
      expect.hasAssertions();

      const rows =
        "SELECT i, i % 30, i % 30 % 9 FROM generate_series(1, 300) AS i";
      await owner.query(
        `CREATE TABLE shop.emptied (id integer PRIMARY KEY, zip integer, city integer);
         CREATE TABLE shop.partly (id integer PRIMARY KEY, zip integer, city integer) PARTITION BY RANGE (id);
         CREATE TABLE shop.partly_low PARTITION OF shop.partly FOR VALUES FROM (0) TO (100);
         CREATE TABLE shop.partly_high PARTITION OF shop.partly FOR VALUES FROM (100) TO (1000);
         CREATE TABLE shop.rewritten (id integer PRIMARY KEY, zip integer, city integer);
         CREATE TABLE shop.sums (id integer PRIMARY KEY, reply_count integer);
         CREATE TABLE shop.replies (id integer PRIMARY KEY, sum_id integer REFERENCES shop.sums);
         INSERT INTO shop.emptied ${rows};
         INSERT INTO shop.partly ${rows};
         INSERT INTO shop.rewritten ${rows};
         INSERT INTO shop.sums SELECT i, i % 4 FROM generate_series(1, 40) AS i;
         INSERT INTO shop.replies SELECT row_number() OVER (), s.id FROM shop.sums AS s, generate_series(1, s.reply_count);
         GRANT SELECT ON shop.emptied, shop.partly, shop.rewritten, shop.sums, shop.replies TO fixture_reader`,
      );
      /** What another session does once a query on a table is over. */
      const changes = new Map([
        [/"replies"[^]*LIMIT \$/u, "TRUNCATE shop.replies"],
        [
          /"rewritten"[^]*LIMIT \$/u,
          "ALTER TABLE shop.rewritten ALTER COLUMN zip TYPE bigint",
        ],
        // Between the two queries of one dependency.
        [/AS excesses[^]*"emptied"/u, "TRUNCATE shop.emptied"],
        [
          /LIMIT \$[^]*"partly"|"partly"[^]*LIMIT \$/u,
          "TRUNCATE shop.partly_low",
        ],
      ]);
      const { run } = PostgresqlNormalizationQueryService.prototype;
      const queries = vi
        .spyOn(PostgresqlNormalizationQueryService.prototype, "run")
        .mockImplementation(async function run_(
          this: PostgresqlNormalizationQueryService,
          query,
          sql,
          parameters,
        ) {
          const result = await run.call(this, query, sql, parameters);
          for (const [pattern, change] of changes) {
            if (pattern.test(sql)) {
              changes.delete(pattern);
              await owner.query(change);
            }
          }
          return result;
        });

      const { exitCode, stdout } = await runNormalization(
        ...["emptied", "partly", "rewritten", "sums"].flatMap((table) => [
          "--table",
          table,
        ]),
      );
      queries.mockRestore();
      await owner.query(
        "DROP TABLE shop.emptied, shop.partly, shop.replies, shop.rewritten, shop.sums",
      );

      expect(exitCode).toBe(0);
      expect(changes.size).toBe(0);
      expect(stdout).toContain(
        "- it changed while the run was going on: `shop.emptied`, `shop.partly`, `shop.rewritten`, `shop.sums` (`reply_count`)",
      );
      expect(
        stdout.match(/`shop\.\w+`: (?:no violation|not judged)/gu),
      ).toStrictEqual([
        "`shop.partly`: no violation",
        "`shop.sums`: no violation",
        "`shop.emptied`: not judged",
        "`shop.rewritten`: not judged",
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "runs in a transaction that refuses to write, even for the owner",
    async () => {
      expect.hasAssertions();

      const catalog = vi
        .spyOn(PostgresqlNormalizationCatalogService.prototype, "read")
        .mockImplementationOnce(async (query) => {
          await query("INSERT INTO shop.empties VALUES (1)");
          return { skipped: [], tables: [] };
        });
      const { exitCode, stderr } = await runCliCommandLine({
        argv: [
          "postgresql-normalization",
          "--source-uri",
          postgresUri(container.connection),
        ],
      });
      catalog.mockRestore();

      expect(exitCode).toBe(1);
      expect(stderr).toContain(
        "cannot execute INSERT in a read-only transaction",
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each([
    [["--schema", "nowhere"], "--schema names no schema with tables: nowhere"],
    [["--table", "nothing"], "--table names no table that was read: nothing"],
    [
      ["--table", "other.widgets"],
      "--table names no table that was read: other.widgets",
    ],
    [
      ["--schema", "other", "--table", "cities"],
      "--table cities needs its schema, since several were read: write it as <schema>.cities",
    ],
  ])(
    "fails on %j, naming it",
    async (argv, message) => {
      expect.hasAssertions();

      const { exitCode, stderr, stdout } = await runNormalization(...argv);

      expect(exitCode).toBe(1);
      expect(stderr).toBe(`${message}\n`);
      expect(stdout).toBe("");
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "fails on a refused login without showing its password",
    async () => {
      expect.hasAssertions();

      const { exitCode, logs, stderr } = await runCliCommandLine({
        argv: [
          "postgresql-normalization",
          "--source-uri",
          postgresUri({ ...container.connection, password: "wrong@secret" }),
        ],
      });

      expect(exitCode).toBe(1);
      expect(stderr).toContain("password authentication failed");
      expect([stderr, ...logs].join("\n")).not.toContain("secret");
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
