import { Module } from "@nestjs/common";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GraphqlSchemaCommand } from "./graphql-schema.command";
import { GraphqlSchemaService } from "./graphql-schema.service";

import type { GraphqlSchemaOptions } from "./graphql-schema.types";

@Module({})
class ApiModule {}

describe(GraphqlSchemaCommand, () => {
  const originalExitCode = process.exitCode;
  const options: GraphqlSchemaOptions = {
    export: "ApiModule",
    module: "src/api.module.ts",
  };
  let stderr: ReturnType<typeof vi.spyOn>;

  /** Builds the command over a service whose API emits a fixed schema. */
  const build = async (
    autoSchemaFile: unknown = "src/schema.gql",
  ): Promise<{
    command: GraphqlSchemaCommand;
    service: GraphqlSchemaService;
  }> => {
    const { instance, module } = await buildTestingModule(
      GraphqlSchemaCommand,
      { mocks: [GraphqlSchemaService] },
    );
    const service = module.get(GraphqlSchemaService);
    vi.mocked(service.load).mockResolvedValue(ApiModule);
    vi.mocked(service.findSettings).mockReturnValue({
      autoSchemaFile,
      buildSchemaOptions: { orphanedTypes: [] },
    });
    vi.mocked(service.print).mockResolvedValue("type Query {}\n");

    return { command: instance, service };
  };

  beforeEach(() => {
    stderr = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    process.exitCode = undefined;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GraphqlSchemaCommand, {
      mocks: [GraphqlSchemaService],
    });

    expect(instance).toBeInstanceOf(GraphqlSchemaCommand);
  });

  it("parses the flags to the values named", async () => {
    expect.hasAssertions();

    const { command } = await build();

    expect([
      command.parseCheck(),
      command.parseExport("ApiModule"),
      command.parseModule("src/api.module.ts"),
    ]).toStrictEqual([true, "ApiModule", "src/api.module.ts"]);
  });

  it("refuses to run without the root module named", async () => {
    expect.hasAssertions();

    const { command } = await build();

    await expect(
      command.run([], { module: "src/api.module.ts" }),
    ).rejects.toThrow("--module and --export");
  });

  it("refuses a root module that names no schema file", async () => {
    expect.hasAssertions();

    const { command } = await build(true);

    await expect(command.run([], options)).rejects.toThrow(
      "sets no autoSchemaFile path",
    );
  });

  it("writes the schema to the file the root module names, built with its options", async () => {
    expect.hasAssertions();

    const { command, service } = await build();

    await command.run([], options);

    expect(service.print).toHaveBeenCalledWith(expect.any(Function), {
      autoSchemaFile: "src/schema.gql",
      buildSchemaOptions: { orphanedTypes: [] },
    });
    expect(service.write).toHaveBeenCalledWith(
      "src/schema.gql",
      "type Query {}\n",
    );
  });

  it("passes the check when the file is current, and writes nothing", async () => {
    expect.hasAssertions();

    const { command, service } = await build();
    vi.mocked(service.isCurrent).mockResolvedValue(true);

    await command.run([], { ...options, check: true });

    expect(process.exitCode).toBeUndefined();
    expect(service.write).not.toHaveBeenCalled();
  });

  it("fails the check and names the file when it is stale", async () => {
    expect.hasAssertions();

    const { command, service } = await build();
    vi.mocked(service.isCurrent).mockResolvedValue(false);

    await command.run([], { ...options, check: true });

    expect(process.exitCode).toBe(1);
    expect(stderr).toHaveBeenCalledWith(
      expect.stringContaining("src/schema.gql is stale"),
    );
    expect(service.write).not.toHaveBeenCalled();
  });
});
