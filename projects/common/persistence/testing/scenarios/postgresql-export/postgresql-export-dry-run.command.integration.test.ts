import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";

import { runCliCommandLine } from "../../command-line-runner";
import { INTEGRATION_TEST_TIMEOUT_MILLISECONDS } from "../../fixtures/fixture-persistence";

const PASSWORD = "hunter2-secret";

/** Nothing listens on port 1, so any connection attempt would fail loudly. */
const UNREACHABLE_SOURCE_URI = `postgresql://fixture_username:${PASSWORD}@127.0.0.1:1/fixture_development`;

describe("postgresql-export --dry-run", () => {
  const directory = useTemporaryDirectory("export-dry-run");
  let file: string;
  let runs: string;
  let searchPath: string;

  /** `postgresql-export --dry-run` of `fixture.widgets` to `file`, plus `extra`. */
  async function runDryRun(
    ...extra: readonly string[]
  ): ReturnType<typeof runCliCommandLine> {
    return runCliCommandLine({
      argv: [
        "postgresql-export",
        "--source-uri",
        UNREACHABLE_SOURCE_URI,
        "--table",
        "fixture.widgets",
        "--file",
        file,
        "--dry-run",
        ...extra,
      ],
      env: { PATH: searchPath },
    });
  }

  beforeAll(() => {
    file = path.join(directory(), "fixture.dump");
    runs = path.join(directory(), "runs");
    const bin = path.join(directory(), "bin");
    fs.mkdirSync(bin);
    // Records each argument list, then hands over to the real pg_dump.
    const script = path.join(bin, "pg_dump");
    fs.writeFileSync(
      script,
      [
        "#!/bin/sh",
        `echo "$@" >> "${runs}"`,
        `PATH="${process.env["PATH"] ?? ""}"`,
        `exec pg_dump "$@"`,
        "",
      ].join("\n"),
    );
    fs.chmodSync(script, 0o755);
    searchPath = `${bin}${path.delimiter}${process.env["PATH"] ?? ""}`;
  });

  it(
    "prints the plan for an unreachable source, running only pg_dump --version",
    async () => {
      const result = await runDryRun("--data");

      const output = result.logs.join("\n");

      expect(result.exitCode).toBe(0);
      expect(output).toContain('database "fixture_development" on 127.0.0.1');
      expect(output).toContain("Planning to export data of fixture.widgets");
      expect(output).toContain(`Planning to create ${file}`);
      expect(`${output}${result.stderr}`).not.toContain(PASSWORD);
      expect(fs.readFileSync(runs, "utf8")).toBe("--version\n");
      expect(fs.readdirSync(directory()).toSorted()).toStrictEqual([
        "bin",
        "runs",
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "leaves an existing file as it was with --overwrite",
    async () => {
      fs.writeFileSync(file, "an earlier dump");
      const modifiedAt = new Date("2020-01-01T00:00:00Z");
      fs.utimesSync(file, modifiedAt, modifiedAt);

      const result = await runDryRun("--ddl", "--overwrite");

      expect(result.exitCode).toBe(0);
      expect(result.logs.join("\n")).toContain(`Planning to overwrite ${file}`);
      expect(fs.readFileSync(file, "utf8")).toBe("an earlier dump");
      expect(fs.statSync(file).mtime).toStrictEqual(modifiedAt);
      expect(fs.readdirSync(directory()).toSorted()).toStrictEqual([
        "bin",
        "fixture.dump",
        "runs",
      ]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "still refuses an existing file without --overwrite",
    async () => {
      fs.writeFileSync(file, "an earlier dump");

      const result = await runDryRun("--data");

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(`${file} already exists`);
      expect(result.stderr).not.toContain(PASSWORD);
      expect(fs.readFileSync(file, "utf8")).toBe("an earlier dump");
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
