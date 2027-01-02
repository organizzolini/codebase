import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { ExecutionService } from "@codebase/processes";

import { PostgresqlSeedService } from "../../../src/modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.service";
import { runCliCommandLine } from "../../command-line-runner";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../../..");

/** Tables only migrations fill, which a merge of every table refuses. */
const MIGRATION_SEEDED = [
  "measures",
  "metric_expressions",
  "metric_expressions_closure",
  "metrics",
];

const PROJECT_SCHEMA = z.object({
  name: z.string(),
  targets: z.looseObject({
    seed: z
      .looseObject({
        options: z.object({ args: z.string() }).optional(),
      })
      .optional(),
  }),
});

/** Every database project whose `seed` target passes arguments of its own. */
const SEEDS = fs
  .globSync("projects/**/*-db/project.json", { cwd: WORKSPACE_ROOT })
  .flatMap((file) => {
    const { name, targets } = PROJECT_SCHEMA.parse(
      JSON.parse(fs.readFileSync(path.join(WORKSPACE_ROOT, file), "utf8")),
    );
    const line = targets.seed?.options?.args;
    if (line === undefined) return [];
    const argv = [...line.matchAll(/"([^"]*)"|(\S+)/gu)].map(
      ([, quoted, bare]) => quoted ?? bare ?? "",
    );
    return [{ argv, folder: path.dirname(file), name }];
  });

/** The values passed to each `flag` of `argv`. */
const valuesOf = (argv: readonly string[], flag: string): string[] =>
  argv.filter((_value, index) => argv[index - 1] === flag);

/** The tables a project's migrations leave in its own schema, its private one never copied. */
function tablesOf(folder: string): string[] {
  const directory = path.join(WORKSPACE_ROOT, folder, "migrations");
  const tables = new Set<string>();
  for (const file of fs.globSync("*-up.sql", { cwd: directory }).toSorted()) {
    const sql = fs
      .readFileSync(path.join(directory, file), "utf8")
      .replaceAll(/--.*$/gmu, "");
    for (const [, verb = "", name = "", renamed] of sql.matchAll(
      /\b(create|drop|alter) table (?:if (?:not )?exists )?([\w".]+)(?:\s+rename to ([\w"]+))?/giu,
    )) {
      const [table = "", schema = ""] = name
        .replaceAll('"', "")
        .split(".")
        .toReversed();
      const isAlter = verb.toLowerCase() === "alter";
      if (
        schema.endsWith("_analytical") ||
        schema.endsWith("_private") ||
        table === "typeorm_metadata" ||
        (isAlter && renamed === undefined)
      ) {
        continue;
      }
      if (verb.toLowerCase() !== "create") tables.delete(table);
      if (verb.toLowerCase() !== "drop") {
        tables.add(renamed?.replaceAll('"', "") ?? table);
      }
    }
  }
  return [...tables].toSorted();
}

describe("seed targets", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("finds the targets that pass arguments", () => {
    expect(SEEDS).not.toHaveLength(0);
  });

  it.each(SEEDS)(
    "$name fills every placeholder of its filters",
    async ({ argv, name }) => {
      expect.hasAssertions();

      // No step may start anything, whatever route reaches it.
      vi.spyOn(ExecutionService.prototype, "executeAsync").mockResolvedValue({
        status: 1,
        stderr: "",
        stdout: "",
        timedOut: false,
      });
      const steps = vi
        .spyOn(PostgresqlSeedService.prototype, "run")
        .mockResolvedValue();
      const templates = valuesOf(argv, "--filter");
      const line = templates.join(" ");

      const { exitCode } = await runCliCommandLine({
        argv: [
          "postgresql-seed",
          "--project",
          name,
          ...argv,
          ...(line.includes("{start}") ? ["--limit", "start=2026-12-01"] : []),
        ],
        env: { POSTGRESQL_SEED_SOURCE: "production" },
      });

      expect(exitCode).toBe(0);

      const filters = steps.mock.calls[0]?.[0].filters ?? [];

      expect(filters).toHaveLength(templates.length);
      expect(filters.join(" ")).not.toMatch(/[{}]/u);
    },
  );

  // With `{args}`, nx puts a caller's arguments first, so a default would win.
  it("lets a caller's --limit follow, and so replace, a project's own", () => {
    const { targetDefaults } = z
      .object({
        targetDefaults: z.looseObject({
          seed: z.object({ options: z.object({ command: z.string() }) }),
        }),
      })
      .parse(
        JSON.parse(
          fs.readFileSync(path.join(WORKSPACE_ROOT, "nx.json"), "utf8"),
        ),
      );

    expect(targetDefaults.seed.options.command).not.toContain("{args}");
  });

  it.each(SEEDS.filter(({ argv }) => argv.join(" ").includes("{start}")))(
    "$name fails a period in which nothing starts",
    ({ argv, name }) => {
      const [filter = ""] = valuesOf(argv, "--filter");
      const table = `${name.replace(/-db$/u, "")}.${filter.split("=")[0] ?? ""}`;

      expect(filter).toContain(
        `and exists (select from ${table} where start_local_day between date {start} and date {end})`,
      );
    },
  );

  it.each(SEEDS)(
    "$name limits and lists only tables its migrations create",
    ({ argv, folder }) => {
      const created = tablesOf(folder);
      const listed = valuesOf(argv, "--table");
      const limited = valuesOf(argv, "--filter").map(
        (filter) => filter.split("=")[0] ?? "",
      );

      expect(created).toStrictEqual(expect.arrayContaining(limited));
      // A target that names its tables leaves out only the migration-seeded.
      expect(
        listed.length === 0
          ? created
          : [...listed, ...MIGRATION_SEEDED].toSorted(),
      ).toStrictEqual(created);
    },
  );
});
