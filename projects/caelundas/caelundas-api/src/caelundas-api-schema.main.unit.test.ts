import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./caelundas-api-schema.utilities", () => ({
  printApiSchema: vi.fn().mockResolvedValue("type Query {}\n"),
}));
vi.mock("./caelundas-api.module", () => ({ CaelundasApiModule: {} }));

/**
 * Runs the schema script as the command line would, with these arguments.
 */
async function runScript(...scriptArguments: string[]): Promise<void> {
  vi.resetModules();
  vi.spyOn(process, "argv", "get").mockReturnValue([
    "node",
    "caelundas-api-schema.main.ts",
    ...scriptArguments,
  ]);
  await import("./caelundas-api-schema.main");
}

describe("caelundas api schema script suite", () => {
  let directory: string;
  let file: string;
  let stdout: ReturnType<typeof vi.spyOn>;
  let stderr: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(tmpdir(), "caelundas-api-schema-"));
    file = path.join(directory, "schema.gql");
    stdout = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    stderr = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    process.exitCode = undefined;
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    process.exitCode = undefined;
    await rm(directory, { force: true, recursive: true });
  });

  it("prints the schema when no output file is named", async () => {
    expect.hasAssertions();

    await runScript();

    expect(stdout).toHaveBeenCalledWith("type Query {}\n");
  });

  it("prints the schema when --output has no file after it", async () => {
    expect.hasAssertions();

    await runScript("--output");

    expect(stdout).toHaveBeenCalledWith("type Query {}\n");
  });

  it("writes the schema to the output file", async () => {
    expect.hasAssertions();

    await runScript("--output", file);

    await expect(readFile(file, "utf8")).resolves.toBe("type Query {}\n");
  });

  it("passes the check when the file already holds the schema", async () => {
    expect.hasAssertions();

    await writeFile(file, "type Query {}\n");
    await runScript("--output", file, "--check");

    expect([stderr.mock.calls.length, process.exitCode]).toStrictEqual([
      0,
      undefined,
    ]);
  });

  it("fails the check and names the file when it is stale", async () => {
    expect.hasAssertions();

    await writeFile(file, "type Query { old: Int }\n");
    await runScript("--output", file, "--check");

    expect(process.exitCode).toBe(1);
    expect(stderr).toHaveBeenCalledWith(
      expect.stringContaining(`${file} is stale`),
    );
  });

  it("fails the check when the file does not exist", async () => {
    expect.hasAssertions();

    await runScript("--output", file, "--check");

    expect(process.exitCode).toBe(1);
  });
});
