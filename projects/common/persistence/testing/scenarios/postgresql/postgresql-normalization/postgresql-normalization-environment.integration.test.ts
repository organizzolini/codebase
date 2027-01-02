import { execFileSync, spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  createFileTree,
  loadTypescriptInChildren,
  overrideEnvironment,
  useWorkingDirectory,
} from "@codebase/testing";

import { startPostgresContainer } from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.utilities";
import { PostgresqlNormalizationTablesService } from "../../../../src/modules/postgresql/modules/postgresql-normalization/modules/postgresql-normalization-tables/postgresql-normalization-tables.service";
import { runCliCommandLine } from "../../../command-line-runner";
import {
  connectDataSource,
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
} from "../../../fixtures/fixture-persistence";

import type { StartedPostgresContainer } from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.types";

const PERSISTENCE_FOLDER = fileURLToPath(
  new URL("../../../../", import.meta.url),
);

const READER_PASSWORD = "reader-secret";

/** A later commit: a copied column goes, and a list comes. */
const LATER_MIGRATION = `export class Later1767312000000 {
  async down() {}
  async up(queryRunner: { query(sql: string): Promise<unknown> }): Promise<void> {
    await queryRunner.query('ALTER TABLE "addresses" DROP COLUMN "city", ADD COLUMN "tags" text[]');
  }
}
`;

/** What the branch proposes, its container's port written to a file. */
const MIGRATION = `import fs from "node:fs";

export class Branch1767225600000 {
  async down() {}
  async up(queryRunner) {
    fs.writeFileSync(new URL("../container.port", import.meta.url), String(queryRunner.connection.options.port));
    await queryRunner.query(\`
      CREATE TABLE "addresses" ("id" integer PRIMARY KEY, "zip" text, "city" text, "region" text);
      CREATE TABLE "notes" ("id" integer PRIMARY KEY, "label" text, "tone" text);
      CREATE TABLE "salaries" ("id" integer PRIMARY KEY, "band" text, "amount" text);
      CREATE TABLE "visits" ("id" integer PRIMARY KEY, "note_id" integer REFERENCES "notes", "label" text)\`);
  }
}
`;

/** Deployed: no notes, no region, and a column since dropped. */
const DEPLOYED_SQL = `CREATE SCHEMA fixture;
CREATE TABLE fixture.addresses (id integer PRIMARY KEY, zip text, city text, legacy text);
INSERT INTO fixture.addresses SELECT i, 'zip ' || i % 30, 'city ' || i % 30 % 9, 'old ' || i % 30 FROM generate_series(1, 300) AS i;
CREATE TABLE fixture.salaries (id integer PRIMARY KEY, band text, amount text);
CREATE TABLE fixture.visits (id integer PRIMARY KEY, note_id integer, label text);
INSERT INTO fixture.visits SELECT i, i, 'label ' || i FROM generate_series(1, 20) AS i;
GRANT USAGE ON SCHEMA fixture TO fixture_reader;
GRANT SELECT ON fixture.addresses, fixture.visits TO fixture_reader`;

/** A `kubectl` that forwards to CLUSTER_PORT, or nowhere without it. */
const FAKE_KUBECTL = `#!${process.execPath}
const fs = require("node:fs");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");

const { CLUSTER_PORT, KUBECTL_DIRECTORY } = process.env;
const [verb, , secret] = process.argv.slice(2);
const note = (file, text) =>
  fs.appendFileSync(path.join(KUBECTL_DIRECTORY, file), text + os.EOL);
if (verb === "get") {
  note("secrets", secret);
  const encode = (text) => Buffer.from(text).toString("base64");
  console.log(
    JSON.stringify({
      data: { password: encode("${READER_PASSWORD}"), username: encode("fixture_reader") },
    }),
  );
} else {
  const port = Number(process.argv.find((item) => item.endsWith(":5432")).split(":")[0]);
  const server = net.createServer((socket) => {
    socket.on("error", () => {});
    if (CLUSTER_PORT === undefined) {
      note("waiting", "");
      return;
    }
    const upstream = net.connect(Number(CLUSTER_PORT), "localhost");
    upstream.on("error", () => socket.destroy());
    socket.pipe(upstream).pipe(socket);
  });
  server.listen(port, "127.0.0.1", () => {
    note("forwards", String(process.pid));
    console.log("Forwarding from 127.0.0.1:" + port + " -> 5432");
  });
}
`;

/** The lines the fake `kubectl` noted in a file. */
const readNotes = (directory: string, file: string): string[] => {
  const name = path.join(directory, file);

  return fs.existsSync(name)
    ? fs.readFileSync(name, "utf8").trim().split("\n")
    : [];
};

/** Puts the fake `kubectl` first on PATH; returns its folder of notes. */
const useKubectl = (clusterPort?: number): string => {
  const directory = createFileTree({ kubectl: FAKE_KUBECTL });
  fs.chmodSync(path.join(directory, "kubectl"), 0o755);
  overrideEnvironment({
    ...(clusterPort === undefined ? {} : { CLUSTER_PORT: String(clusterPort) }),
    KUBECTL_DIRECTORY: directory,
    PATH: `${directory}${path.delimiter}${process.env["PATH"] ?? ""}`,
  });
  return directory;
};

/** A database project's folder with the branch's migration, and nothing recorded. */
const createProject = (): string =>
  path.join(
    createFileTree(
      {
        "fixture-db/documentation/.gitkeep": "",
        "fixture-db/migrations/1767225600000-branch.ts": MIGRATION,
        "fixture-db/package.json": '{ "type": "module" }',
        // What a comparison links into both sides.
        ".gitignore": "node_modules",
        "fixture-db/node_modules/fixture/package.json": "{}",
      },
      { repository: true },
    ),
    "fixture-db",
  );

/** Commits every file of a project's repository. */
const commit = (project: string, message: string): void => {
  for (const argv of [
    ["add", "--all"],
    [
      ...[
        "user.name=fixture",
        "user.email=fixture@example.com",
        "commit.gpgSign=false",
      ].flatMap((setting) => ["-c", setting]),
      "commit",
      "--quiet",
      "--no-verify",
      `--message=${message}`,
    ],
    ["branch", "--force", message],
  ]) {
    execFileSync("git", ["-C", project, ...argv]);
  }
};

/** The headings and the facts of a comparison. */
const readFacts = (comparison: string): string[] =>
  comparison
    .split("\n")
    .filter((line) => /^#{3,4} |^\| `/u.test(line))
    .map((line) => line.replaceAll(/ +/gu, " "));

/** Whether a process runs, and is no zombie. */
const isRunning = (pid: string): boolean => {
  const { stdout } = spawnSync("ps", ["-o", "stat=", "-p", pid], {
    encoding: "utf8",
  });

  return /^[^Z]/u.test(stdout.trim());
};

/** What a run left: containers of its port, and forwards still running. */
const findLeft = (project: string, kubectl: string): string[] => {
  const port = fs.readFileSync(path.join(project, "container.port"), "utf8");
  const containers = execFileSync(
    "docker",
    ["ps", "--all", "--quiet", "--filter", `publish=${port}`],
    { encoding: "utf8" },
  ).trim();

  return [
    ...(containers === "" ? [] : [containers]),
    ...readNotes(kubectl, "forwards").filter((pid) => isRunning(pid)),
  ];
};

describe("postgresql-normalization-measure and -compare with --environment", () => {
  let cluster: StartedPostgresContainer;

  /** Runs `command` in `project` on the cluster's `environment`. */
  const runProject = async (
    command: "compare" | "measure",
    project: string,
    environment: string,
    ...argv: readonly string[]
  ): ReturnType<typeof runCliCommandLine> => {
    useWorkingDirectory(project);
    return runCliCommandLine({
      argv: [
        `postgresql-normalization-${command}`,
        `--environment=${environment}`,
        ...argv,
      ],
    });
  };

  /** Changes the rows or the tables deployed, as their owner. */
  const changeProduction = async (sql: string): Promise<void> => {
    const production = await connectDataSource({
      ...cluster.connection,
      database: "fixture_production",
      password: cluster.admin.password,
      username: cluster.admin.username,
    });
    await production.query(sql);
    await production.destroy();
  };

  beforeAll(async () => {
    cluster = await startPostgresContainer({
      migrations: [],
      project: "fixture",
    });
    const login = {
      ...cluster.connection,
      password: cluster.admin.password,
      username: cluster.admin.username,
    };
    const admin = await connectDataSource(login);
    await admin.query(
      `CREATE ROLE fixture_reader LOGIN PASSWORD '${READER_PASSWORD}'`,
    );
    await admin.query("CREATE DATABASE fixture_production");
    await admin.query("CREATE DATABASE fixture_staging");
    await admin.destroy();
    await changeProduction(DEPLOYED_SQL);
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await cluster.stop();
  }, INTEGRATION_TEST_TIMEOUT_MILLISECONDS);

  it(
    "tests the branch's schema on the rows deployed, through the reader alone",
    async () => {
      expect.hasAssertions();

      const kubectl = useKubectl(cluster.connection.port);
      const project = createProject();
      const { exitCode, logs, stderr, stdout } = await runProject(
        "measure",
        project,
        "production",
        "--format=markdown",
      );
      const [, summary = "", facts = "", untested] =
        /## Summary\n([^]*?)\n## ([^]*)\n## Not tested\n\n([^]*)/u.exec(
          stdout,
        ) ?? [];

      expect({ exitCode, logs }).toStrictEqual({ exitCode: 0, logs: [] });
      expect(readFacts(summary)).toStrictEqual([
        "| `fixture.addresses` | no violation found up to Second Normal Form | 270 (30%) | 1 fully |",
        "| `fixture.visits` | not judged, no dependency was decided | none confirmed | 1 possibly |",
        "| `fixture.notes` | not judged, its rows were not tested | not tested | none |",
        "| `fixture.salaries` | not judged, its rows were not tested | not tested | none |",
      ]);
      // No dependency without rows that show it, only the copy of a label.
      expect(readFacts(facts)).toStrictEqual([
        "| `city` follows from `zip` | 270 times |",
        "| `label` may follow from `note_id` through `label` of `fixture.notes` | not counted |",
      ]);
      expect(stdout).not.toContain("legacy");
      expect(untested)
        .toBe(`- a table it is linked to is not deployed yet, or cannot be read: \`fixture.visits\` (\`label\`)
- it is not deployed yet: \`fixture.addresses\` (\`region\`), \`fixture.notes\`
- the login may not read all of it: \`fixture.salaries\`
`);
      expect(readNotes(kubectl, "secrets")).toStrictEqual([
        "fixture-postgres-reader",
      ]);
      expect(stderr).not.toContain(READER_PASSWORD);
      expect(readNotes(kubectl, "forwards")).toHaveLength(1);
      expect(findLeft(project, kubectl)).toStrictEqual([]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "claims nothing of a project not deployed yet, and succeeds",
    async () => {
      expect.hasAssertions();

      useKubectl(cluster.connection.port);
      const { exitCode, stdout } = await runProject(
        "measure",
        createProject(),
        "staging",
        "--format=markdown",
      );

      expect(exitCode).toBe(0);
      expect(stdout).not.toMatch(
        /[Ff]ully denormalized:|no violation found up/u,
      );
      expect(stdout.split("## Not tested\n\n")[1]).toBe(
        "- it is not deployed yet: `fixture.addresses`, `fixture.notes`, `fixture.salaries`, `fixture.visits`\n",
      );
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "records a report, and prints what is new or gone since",
    async () => {
      expect.hasAssertions();

      useKubectl(cluster.connection.port);
      const project = createProject();
      const record = path.join(project, "documentation/normalization.md");

      await runProject("measure", project, "production", "--write");
      const recorded = fs.readFileSync(record, "utf8");
      const again = await runProject(
        "measure",
        project,
        "production",
        "--write",
      );

      expect(again.stderr).toContain(
        "documentation/normalization.md is up to date",
      );

      const same = await runProject("measure", project, "production");

      expect(same.exitCode).toBe(0);
      expect(same.stdout).toBe("No repeated fact is new or gone.\n");

      await changeProduction(
        "UPDATE fixture.addresses SET city = 'city ' || id % 11; UPDATE fixture.visits SET label = 'label ' || id % 3",
      );
      try {
        const changed = await runProject(
          "measure",
          project,
          "production",
          "--check",
        );

        expect(changed.exitCode).toBe(0);
        expect(readFacts(changed.stdout)).toStrictEqual([
          "### Gone",
          "#### `fixture.addresses`",
          "| `city` follows from `zip` | 270 times |",
        ]);
        expect(fs.readFileSync(record, "utf8")).toBe(recorded);
      } finally {
        await changeProduction(
          "UPDATE fixture.addresses SET city = 'city ' || id % 30 % 9; UPDATE fixture.visits SET label = 'label ' || id",
        );
      }
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "compares the schemas of two commits on the same rows, and nothing without a migration",
    async () => {
      expect.hasAssertions();

      const kubectl = useKubectl(cluster.connection.port);
      const project = createProject();
      commit(project, "before");
      fs.writeFileSync(path.join(project, "documentation/notes.md"), "");
      commit(project, "documented");
      fs.writeFileSync(
        path.join(project, "migrations/1767312000000-later.ts"),
        LATER_MIGRATION,
      );
      commit(project, "after");

      const same = await runProject(
        "compare",
        project,
        "production",
        "--base=before",
        "--head=documented",
      );

      expect({ exitCode: same.exitCode, stdout: same.stdout }).toStrictEqual({
        exitCode: 0,
        stdout: "No repeated fact is new or gone.\n",
      });
      expect(readNotes(kubectl, "forwards")).toStrictEqual([]);

      const changed = await runProject(
        "compare",
        project,
        "production",
        "--base=before",
        "--head=after",
      );

      expect({
        exitCode: changed.exitCode,
        stderr: changed.stderr,
      }).toStrictEqual({
        exitCode: 0,
        stderr: expect.stringContaining("Testing tables: 1\n"),
      });
      expect(readFacts(changed.stdout)).toStrictEqual([
        "### New",
        "#### `fixture.addresses`",
        "| `tags` may hold several values in one cell | not counted |",
        "### Gone",
        "#### `fixture.addresses`",
        "| `city` follows from `zip` | 270 times |",
      ]);
      expect(readNotes(kubectl, "forwards")).toHaveLength(1);
      expect(
        readNotes(kubectl, "forwards").filter((pid) => isRunning(pid)),
      ).toStrictEqual([]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "closes the forward and the container after an error, the password masked",
    async () => {
      expect.hasAssertions();

      const kubectl = useKubectl(cluster.connection.port);
      const project = createProject();
      vi.spyOn(
        PostgresqlNormalizationTablesService.prototype,
        "test",
      ).mockRejectedValueOnce(new Error(`no table for ${READER_PASSWORD}`));
      const { exitCode, logs, stderr } = await runProject(
        "measure",
        project,
        "production",
      );

      expect(exitCode).toBe(1);
      expect(stderr).toContain("no table for ");
      expect([stderr, ...logs].join("\n")).not.toContain(READER_PASSWORD);
      expect(readNotes(kubectl, "forwards")).toHaveLength(1);
      expect(findLeft(project, kubectl)).toStrictEqual([]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it.each([
    ["SIGINT", 130],
    ["SIGTERM", 143],
  ] as const)(
    "leaves no container and no forward behind on %s, and exits %i",
    async (signal, code) => {
      expect.hasAssertions();

      loadTypescriptInChildren(
        path.join(PERSISTENCE_FOLDER, "configuration/tsconfig.json"),
      );
      const kubectl = useKubectl();
      const project = createProject();
      // In a group of its own, so that the signal reaches the command alone.
      const child = spawn(
        process.execPath,
        [
          path.join(PERSISTENCE_FOLDER, "src/persistence.main.ts"),
          "postgresql-normalization-measure",
          "--environment=production",
        ],
        { cwd: project, detached: true, stdio: "ignore" },
      );

      try {
        await vi.waitFor(
          () => {
            expect(readNotes(kubectl, "waiting")).toHaveLength(1);
          },
          { interval: 200, timeout: 50_000 },
        );

        expect(findLeft(project, kubectl)).toHaveLength(2);

        child.kill(signal);
        const [exitCode]: unknown[] = await once(child, "exit");

        expect(exitCode).toBe(code);

        await vi.waitFor(() => {
          expect(findLeft(project, kubectl)).toStrictEqual([]);
        });
      } finally {
        child.kill("SIGKILL");
      }
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
