import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SchemaCommand } from "./schema.command";
import { SchemaService } from "./schema.service";

describe(SchemaCommand, () => {
  const originalExitCode = process.exitCode;
  let stdout: ReturnType<typeof vi.spyOn>;
  let stderr: ReturnType<typeof vi.spyOn>;

  /** Builds the command over a service that prints a fixed schema. */
  const build = async (): Promise<{
    command: SchemaCommand;
    service: SchemaService;
  }> => {
    const { instance, module } = await buildTestingModule(SchemaCommand, {
      mocks: [SchemaService],
    });
    const service = module.get(SchemaService);
    vi.mocked(service.print).mockResolvedValue("type Query {}\n");

    return { command: instance, service };
  };

  beforeEach(() => {
    stdout = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    stderr = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    process.exitCode = undefined;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SchemaCommand, {
      mocks: [SchemaService],
    });

    expect(instance).toBeInstanceOf(SchemaCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(SchemaCommand, { mocks: [SchemaService] });
  });

  it("parses --check as true and --output as the file named", async () => {
    expect.hasAssertions();

    const { command } = await build();

    expect([
      command.parseCheck(),
      command.parseOutput("schema.gql"),
    ]).toStrictEqual([true, "schema.gql"]);
  });

  it("prints the schema when no output file is named", async () => {
    expect.hasAssertions();

    const { command } = await build();

    await command.run([]);

    expect(stdout).toHaveBeenCalledWith("type Query {}\n");
  });

  it("writes the schema to the output file", async () => {
    expect.hasAssertions();

    const { command, service } = await build();

    await command.run([], { output: "schema.gql" });

    expect(service.write).toHaveBeenCalledWith("schema.gql", "type Query {}\n");
  });

  it("passes the check when the file is current, and writes nothing", async () => {
    expect.hasAssertions();

    const { command, service } = await build();
    vi.mocked(service.isCurrent).mockResolvedValue(true);

    await command.run([], { check: true, output: "schema.gql" });

    expect(process.exitCode).toBeUndefined();
    expect(service.write).not.toHaveBeenCalled();
  });

  it("fails the check and names the file when it is stale", async () => {
    expect.hasAssertions();

    const { command, service } = await build();
    vi.mocked(service.isCurrent).mockResolvedValue(false);

    await command.run([], { check: true, output: "schema.gql" });

    expect(process.exitCode).toBe(1);
    expect(stderr).toHaveBeenCalledWith(
      expect.stringContaining("schema.gql is stale"),
    );
  });
});
