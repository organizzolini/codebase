import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createFileTree,
  loadTypescriptInChildren,
  useWorkingDirectory,
} from "@codebase/testing";

import { runCliCommandLine } from "../../../../../../../testing/command-line-runner";
import { PostgresqlContainerService } from "../../../postgresql-container/postgresql-container.service";

import { PostgresqlNormalizationSourcesService } from "./postgresql-normalization-sources.service";

import type { MockInstance } from "vitest";

/** The persistence project, whose command line the last tests run. */
const PERSISTENCE_FOLDER = fileURLToPath(
  new URL("../../../../../../../", import.meta.url),
);

/** Creates a table in which each zip has one city. */
const ADDRESSES_MIGRATION = `export class Addresses1767225600000 {
  async down() {}
  async up(queryRunner) {
    await queryRunner.query('CREATE TABLE "addresses" ("id" integer PRIMARY KEY, "zip" text, "city" text)');
  }
}
`;

const BROKEN_MIGRATION = `export class Broken1767225600001 {
  async down() {}
  async up(queryRunner) {
    await queryRunner.query("SELECT 'fixture_password' FROM missing_table");
  }
}
`;

/** Loads rows through nothing but the container's environment. */
const SEED_SCRIPT = `import pg from ${JSON.stringify(import.meta.resolve("pg"))};

const { env } = process;
const client = new pg.Client({
  database: env.FIXTURE_POSTGRES_DATABASE,
  host: env.FIXTURE_POSTGRES_HOST,
  password: env.FIXTURE_POSTGRES_PASSWORD,
  port: Number(env.FIXTURE_POSTGRES_PORT),
  user: env.FIXTURE_POSTGRES_USERNAME,
});
await client.connect();
await client.query(
  \`INSERT INTO \${env.FIXTURE_POSTGRES_SCHEMA}.addresses SELECT i, 'zip ' || i % 30, 'city ' || i % 30 % 9 FROM generate_series(1, 300) AS i\`,
);
await client.end();
`;

/** A project folder with these files and its first migration. */
const createProject = (files: Readonly<Record<string, string>> = {}): string =>
  path.join(
    createFileTree(
      Object.fromEntries(
        Object.entries({
          "migrations/1767225600000-addresses.ts": ADDRESSES_MIGRATION,
          "package.json": '{ "type": "module" }',
          ...files,
        }).map(([name, contents]) => [`fixture-db/${name}`, contents]),
      ),
    ),
    "fixture-db",
  );

/** The ids of the containers, running or not, that `filter` selects. */
const findContainers = (filter: string): string =>
  execFileSync("docker", ["ps", "--all", "--quiet", "--filter", filter], {
    encoding: "utf8",
  }).trim();

describe(PostgresqlNormalizationSourcesService, () => {
  let start: MockInstance<PostgresqlContainerService["start"]>;

  /** Checks that the run's one container is gone. */
  const expectStopped = (): void => {
    const [result] = start.mock.settledResults;
    const id = result?.type === "fulfilled" ? result.value.id : undefined;

    expect(id).toBeDefined();
    expect(findContainers(`id=${String(id)}`)).toBe("");
  };

  /** Runs the command on the project in `directory`. */
  const runProject = async (
    directory: string,
    ...argv: readonly string[]
  ): ReturnType<typeof runCliCommandLine> => {
    useWorkingDirectory(directory);
    return runCliCommandLine({
      argv: ["postgresql-normalization-measure", "--format=markdown", ...argv],
    });
  };

  beforeEach(() => {
    start = vi.spyOn(PostgresqlContainerService.prototype, "start");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("lists no dependency of the migrated schema, without rows, and stops the container", async () => {
    const { exitCode, stderr, stdout } = await runProject(createProject());

    expect(exitCode).toBe(0);
    expect(stdout).toMatch(
      /\| `fixture\.addresses` *\| not judged, only the schema was read *\|/u,
    );
    expect(stderr).toContain("Testing no rows");

    expectStopped();
  });

  it("confirms a finding on the rows of a seed command", async () => {
    const directory = createProject({ "seed.mjs": SEED_SCRIPT });

    const { exitCode, stdout } = await runProject(
      directory,
      "--seed-command",
      `node ${path.join(directory, "seed.mjs")}`,
    );

    expect(exitCode).toBe(0);
    expect(stdout).toMatch(/Fully denormalized:[^]*`city` follows from `zip`/u);
  });

  it("names a seed command that fails, its password masked, and stops the container", async () => {
    const { exitCode, stderr } = await runProject(
      createProject(),
      "--seed-command",
      "test $FIXTURE_POSTGRES_PASSWORD != fixture_password || exit 3",
    );

    expect(exitCode).toBe(1);
    expect(stderr).toContain(
      "--seed-command exited 3: test $FIXTURE_POSTGRES_PASSWORD != **** || exit 3",
    );
    expect(stderr).not.toContain("fixture_password");

    expectStopped();
  });

  it("names a migration that fails", async () => {
    const { exitCode, stderr } = await runProject(
      createProject({ "migrations/1767225600001-broken.ts": BROKEN_MIGRATION }),
    );

    expect(exitCode).toBe(1);
    expect(stderr).toContain(
      'Broken1767225600001 failed: relation "missing_table" does not exist',
    );
    expect(stderr).not.toContain("fixture_password");
  });

  it.each([
    ["SIGINT", 130],
    ["SIGTERM", 143],
  ] as const)(
    "removes the container on %s, and exits %i",
    async (signal, code) => {
      loadTypescriptInChildren(
        path.join(PERSISTENCE_FOLDER, "configuration/tsconfig.json"),
      );
      const directory = createProject();
      // In a group of its own, so that the seed's `sleep` can be ended too.
      const child = spawn(
        process.execPath,
        [
          path.join(PERSISTENCE_FOLDER, "src/persistence.main.ts"),
          "postgresql-normalization-measure",
          "--seed-command=echo loading; echo $FIXTURE_POSTGRES_PORT > port; mv port seeded; sleep 300",
        ],
        {
          cwd: directory,
          detached: true,
          stdio: ["ignore", "pipe", "pipe"],
        },
      );
      const output = { stderr: "", stdout: "" };
      for (const name of ["stderr", "stdout"] as const) {
        child[name].setEncoding("utf8").on("data", (chunk: string) => {
          output[name] += chunk;
        });
      }

      try {
        const seeded = path.join(directory, "seeded");
        await vi.waitFor(
          () => {
            expect(fs.existsSync(seeded)).toBe(true);
          },
          { interval: 200, timeout: 90_000 },
        );
        const filter = `publish=${fs.readFileSync(seeded, "utf8").trim()}`;

        expect(findContainers(filter)).not.toBe("");

        child.kill(signal);
        const [exitCode]: unknown[] = await once(child, "exit");

        expect(exitCode).toBe(code);
        expect(findContainers(filter)).toBe("");
        expect(output.stderr).toContain("loading\n");
        expect(output.stdout).toBe("");
      } finally {
        if (child.pid !== undefined) process.kill(-child.pid, "SIGKILL");
      }
    },
  );
});
