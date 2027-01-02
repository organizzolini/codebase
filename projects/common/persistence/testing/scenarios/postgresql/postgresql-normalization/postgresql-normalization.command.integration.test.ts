import fs from "node:fs";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";

import { startPostgresContainer } from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.utilities";
import { PostgresqlNormalizationCatalogService } from "../../../../src/modules/postgresql/modules/postgresql-normalization/modules/postgresql-normalization-analysis/modules/postgresql-normalization-catalog/postgresql-normalization-catalog.service";
import { PostgresqlNormalizationQueryService } from "../../../../src/modules/postgresql/modules/postgresql-normalization/modules/postgresql-normalization-tables/modules/postgresql-normalization-query/postgresql-normalization-query.service";
import { PostgresqlNormalizationTablesService } from "../../../../src/modules/postgresql/modules/postgresql-normalization/modules/postgresql-normalization-tables/postgresql-normalization-tables.service";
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
import type { PostgresNormalizationReport } from "../../../../src/modules/postgresql/modules/postgresql-normalization/postgresql-normalization.types";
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
  "shop.courses": ["join-dependency course+teacher, book+teacher observed"],
  "shop.deliveries": ["dependency zip -> town near"],
  "shop.invoices": ["copied-parent-column currency observed"],
  "shop.keyless": ["dependency zip -> city observed"],
  "shop.offers": [
    "join-dependency company+product, agent+product, agent+company observed",
  ],
  "shop.order_lines": ["dependency product -> product_name observed"],
  "shop.people": ["shortcut-foreign-key home_country_id observed"],
  "shop.sales": ["copied-parent-column price near"],
  "shop.tags_closure": ["derived-column id_ancestor declared"],
};

describe("postgresql-normalization-measure --source-uri", () => {
  let container: StartedPostgresContainer;
  let owner: DataSource;
  let readerUri: string;

  /** Runs the command as a login that only reads. */
  const runNormalization = async (
    ...argv: readonly string[]
  ): ReturnType<typeof runCliCommandLine> =>
    runCliCommandLine({
      argv: [
        "postgresql-normalization-measure",
        "--source-uri",
        readerUri,
        ...argv,
      ],
    });

  /** The findings of a report in JSON, by table. */
  const summarize = (report: string): Record<string, string[]> => {
    const { tables } = JSON.parse(report) as PostgresNormalizationReport;

    return Object.fromEntries(
      tables
        .filter(({ findings }) => findings.length > 0)
        .map(({ findings, name }) => [
          name,
          findings.map(({ candidate, grade }) => {
            if (candidate.kind === "dependency") {
              return `dependency ${candidate.determinant.join("+")} -> ${candidate.dependents.join("+")} ${grade}`;
            }
            if (candidate.kind === "join-dependency") {
              return `join-dependency ${candidate.components.map((part) => part.join("+")).join(", ")} ${grade}`;
            }
            const columns =
              "columns" in candidate ? candidate.columns : [candidate.column];
            return `${candidate.kind} ${columns.join("+")} ${grade}`;
          }),
        ]),
    );
  };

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

      const { exitCode, stdout } = await runNormalization("--format=json");

      expect(exitCode).toBe(0);
      expect(summarize(stdout)).toStrictEqual(FINDINGS);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "writes a page that keeps rows and the password out of all output",
    async () => {
      expect.hasAssertions();

      const file = path.join(
        createTemporaryDirectory("fixture-normalization"),
        "report.md",
      );
      const { exitCode, logs, stderr, stdout } = await runNormalization(
        "--output",
        file,
      );
      const report = fs.readFileSync(file, "utf8");
      const output = [stdout, stderr, ...logs, report].join("\n");
      const rows = report
        .split("\n")
        .map((line) => line.replaceAll(/ +/gu, " "))
        .filter((line) =>
          /^\| `shop\.(?:cities|courses|empties|keyless|order_lines)`/u.test(
            line,
          ),
        );

      expect(exitCode).toBe(0);
      expect(stdout).toBe("");
      expect(rows).toStrictEqual([
        "| `shop.order_lines` | no violation found up to First Normal Form | 290 (24%) | 1 fully |",
        "| `shop.courses` | no violation found up to Boyce-Codd Normal Form | 130 (59%) | 1 fully |",
        "| `shop.keyless` | not judged, it has no unique key | 30 (38%) | 1 fully |",
        "| `shop.cities` | no violation found up to Fifth Normal Form | none | none |",
        "| `shop.empties` | not judged, it holds no rows | not tested | none |",
      ]);
      expect(report.split("## Not tested\n\n")[1])
        .toBe(`- a materialized view: \`shop.city_counts\`
- a type that Postgres cannot compare: \`shop.places\` (\`spot\`)
- a view: \`shop.city_names\`
- it holds no rows: \`other.widgets\`, \`shop.empties\`
- the login may not read all of it: \`shop.salaries\`
`);
      expect(output).not.toContain(FIXTURE_VALUE);
      expect(output).not.toContain(READER_PASSWORD);
      expect(output).not.toContain(encodeURIComponent(READER_PASSWORD));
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
        const { stdout } = await runNormalization("--format=markdown");

        expect(
          stdout
            .split("\n")
            .filter((line) => line.startsWith("| `shop.few"))
            .map((line) => line.replaceAll(/ +/gu, " "))
            .toSorted(),
        ).toStrictEqual([
          "| `shop.few_json` | not judged, no dependency was decided | none confirmed | 1 possibly |",
          "| `shop.few_real` | no violation found up to Fifth Normal Form | none | none |",
          "| `shop.few_reals` | not judged, no dependency was decided | none confirmed | none |",
          "| `shop.few` | not judged, no dependency was decided | none confirmed | none |",
        ]);
        expect(stdout).toContain(
          "- a type that Postgres cannot compare: `shop.few_json` (`body`), `shop.places` (`spot`)",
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
    "skips a table locked by another session, itself or its partition, and tests the rest",
    async () => {
      expect.hasAssertions();

      const runner = owner.createQueryRunner();
      try {
        await runner.startTransaction();
        await runner.query(
          "LOCK TABLE shop.addresses, shop.events_low IN ACCESS EXCLUSIVE MODE",
        );
        const { exitCode, stdout } = await runNormalization("--format=json");
        const { "shop.addresses": _, ...others } = FINDINGS;

        expect(exitCode).toBe(0);
        expect(summarize(stdout)).toStrictEqual(others);
        expect(
          (JSON.parse(stdout) as PostgresNormalizationReport).skipped,
        ).toStrictEqual(
          expect.arrayContaining(
            ["shop.addresses", "shop.events"].map((table) => ({
              reason: "another session kept it locked",
              table,
            })),
          ),
        );
      } finally {
        await runner.rollbackTransaction();
        await runner.release();
      }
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
         INSERT INTO shop.renamed SELECT i, 'zqx ' || i % 20, 'zqx ' || i % 20 % 9 FROM generate_series(1, 300) AS i;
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
          schemas,
        ) {
          const catalog = await read.call(this, query, schemas);
          await noteLocks(query, "catalog");
          // After the second read, which the tests go by.
          if (catalogs.mock.calls.length === 2) {
            await owner.query(
              "DROP TABLE shop.dropped; ALTER TABLE shop.renamed RENAME COLUMN label TO title",
            );
          }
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

      const { exitCode, stdout } = await runNormalization("--format=markdown");
      const { test } = PostgresqlNormalizationTablesService.prototype;
      vi.spyOn(
        PostgresqlNormalizationTablesService.prototype,
        "test",
      ).mockImplementationOnce(async function test_(
        this: PostgresqlNormalizationTablesService,
        query,
        scope,
      ) {
        return test.call(this, query, scope, 100);
      });
      await runNormalization();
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
          '"invoices"',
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
         INSERT INTO shop.emptied ${rows};
         INSERT INTO shop.partly ${rows};
         INSERT INTO shop.rewritten ${rows};
         GRANT SELECT ON shop.emptied, shop.partly, shop.rewritten TO fixture_reader`,
      );
      /** What another session does once a query on a table is over. */
      const changes = new Map([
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

      const { exitCode, stdout } = await runNormalization("--format=markdown");
      queries.mockRestore();
      await owner.query("DROP TABLE shop.emptied, shop.partly, shop.rewritten");

      expect(exitCode).toBe(0);
      expect(changes.size).toBe(0);
      expect(stdout).toContain(
        "- it changed while the run was going on: `shop.emptied`, `shop.partly`, `shop.rewritten`",
      );
      expect(
        stdout
          .split("\n")
          .filter((line) =>
            /^\| `shop\.(?:emptied|partly|rewritten)/u.test(line),
          )
          .map((line) => line.split("|")[2]?.trim()),
      ).toStrictEqual([
        "no violation found up to Second Normal Form",
        "not judged, its rows were not tested",
        "not judged, its rows were not tested",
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
          "postgresql-normalization-measure",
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

  it(
    "fails on a refused login without showing its password",
    async () => {
      expect.hasAssertions();

      const { exitCode, logs, stderr } = await runCliCommandLine({
        argv: [
          "postgresql-normalization-measure",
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
