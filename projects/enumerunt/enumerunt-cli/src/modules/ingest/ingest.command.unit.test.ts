import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestCommand } from "./ingest.command";
import { BITMAP_LIMIT, DEFAULT_MAX, MAX_NUMBER } from "./ingest.constants";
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

  it("parses a whole --max", async () => {
    const { instance } = await buildTestingModule(
      IngestCommand,
      testingModuleOptions,
    );

    expect(instance.parseMaximum("100")).toBe(100);
  });

  it("accepts the cap itself, which sits far below the 32-bit limit roaringbitmap holds", async () => {
    const { instance } = await buildTestingModule(
      IngestCommand,
      testingModuleOptions,
    );

    expect(instance.parseMaximum(String(MAX_NUMBER))).toBe(MAX_NUMBER);
    expect(MAX_NUMBER).toBeLessThan(BITMAP_LIMIT);
  });

  it.each([
    "0",
    "1.5",
    "abc",
    "50001",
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
