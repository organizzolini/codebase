import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestCommand } from "./ingest.command";
import { DEFAULT_MAX, MAX_NUMBER } from "./ingest.constants";
import { IngestService } from "./ingest.service";

describe(IngestCommand, () => {
  const testingModuleOptions = { mocks: [IngestService] };

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      IngestCommand,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(IngestCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(IngestCommand, testingModuleOptions);
  });

  it("ingests up to the default maximum when no --max is given", async () => {
    expect.hasAssertions();

    const built = await buildTestingModule(IngestCommand, testingModuleOptions);
    await built.instance.run([]);

    expect(built.mock(IngestService).ingest).toHaveBeenCalledExactlyOnceWith(
      DEFAULT_MAX,
    );
  });

  it("ingests up to the given --max", async () => {
    expect.hasAssertions();

    const built = await buildTestingModule(IngestCommand, testingModuleOptions);
    await built.instance.run([], { max: 100 });

    expect(built.mock(IngestService).ingest).toHaveBeenCalledExactlyOnceWith(
      100,
    );
  });

  it("ingests and accepts a million, said as a person reads it", async () => {
    const { instance } = await buildTestingModule(
      IngestCommand,
      testingModuleOptions,
    );

    expect([DEFAULT_MAX, MAX_NUMBER]).toStrictEqual([1_000_000, 1_000_000]);
    expect(() => instance.parseMaximum("1000001")).toThrow(
      "--max must be a whole number from 1 to 1,000,000, got 1000001",
    );
  });

  it("parses a whole --max", async () => {
    const { instance } = await buildTestingModule(
      IngestCommand,
      testingModuleOptions,
    );

    expect(instance.parseMaximum("100")).toBe(100);
  });

  it("accepts the cap itself", async () => {
    const { instance } = await buildTestingModule(
      IngestCommand,
      testingModuleOptions,
    );

    expect(instance.parseMaximum(String(MAX_NUMBER))).toBe(MAX_NUMBER);
  });

  it.each([
    "0",
    "1.5",
    "abc",
    "1000001",
    "2147483648",
    "1e3",
    "0x10",
    " 12",
    "12 ",
    "+12",
    "-5",
    "007",
  ])(
    "rejects --max %s, which is not a whole number in range",
    async (value) => {
      const { instance } = await buildTestingModule(
        IngestCommand,
        testingModuleOptions,
      );

      expect(() => instance.parseMaximum(value)).toThrow(RangeError);
    },
  );
});
