import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorDiscoverAffixesService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DiscoverAffixesCommand } from "./discover-affixes.command";

const SUMMARY = {
  affixes: 12,
  attested: 3,
  linkedStems: 20,
  links: 40,
  prefixes: 5,
  removed: 1,
  suffixes: 7,
  topAffixes: [
    { attested: true, form: "ness", kind: "suffix" as const, wordCount: 9 },
    { attested: false, form: "etry", kind: "suffix" as const, wordCount: 4 },
  ],
  words: 30,
};

describe(DiscoverAffixesCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DiscoverAffixesCommand, {
      mocks: [SempientorDiscoverAffixesService],
    });

    expect(instance).toBeInstanceOf(DiscoverAffixesCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(DiscoverAffixesCommand, {
      mocks: [SempientorDiscoverAffixesService],
    });
  });

  it("parses the options", async () => {
    const { instance } = await buildTestingModule(DiscoverAffixesCommand, {
      mocks: [SempientorDiscoverAffixesService],
    });

    expect(instance.parseLanguage("fr")).toBe("fr");
    expect(instance.parseMinimumAffixLength("3")).toBe(3);
    expect(instance.parseMinimumStemLength("4")).toBe(4);
    expect(instance.parseMinimumWords("5")).toBe(5);
  });

  it("refuses a minimum that is not a whole number from one", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(DiscoverAffixesCommand, {
      mocks: [SempientorDiscoverAffixesService],
    });

    expect(() => instance.parseMinimumAffixLength("0")).toThrow("Too small");
    expect(() => instance.parseMinimumStemLength("2.5")).toThrow(
      "Invalid input",
    );
    expect(() => instance.parseMinimumWords("abc")).toThrow("Invalid input");
  });

  it("logs each chunk of links as the service reports it", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await buildTestingModule(
      DiscoverAffixesCommand,
      { mocks: [SempientorDiscoverAffixesService] },
    );
    const chunk = { kind: "prefix", letter: "a", links: 9 } as const;

    mock(SempientorDiscoverAffixesService).discoverAffixes.mockImplementation(
      async (_input, onProgress) => {
        onProgress?.(chunk);

        const summary = await Promise.resolve(SUMMARY);

        return summary;
      },
    );

    await instance.run([], {});

    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Linked"),
      undefined,
      chunk,
    );
  });

  it("discovers through the service with the options and logs the summary", async () => {
    expect.hasAssertions();

    const { instance, logger, mock } = await buildTestingModule(
      DiscoverAffixesCommand,
      { mocks: [SempientorDiscoverAffixesService] },
    );
    const service = mock(SempientorDiscoverAffixesService);
    const options = {
      language: "fr",
      minimumAffixLength: 3,
      minimumStemLength: 4,
      minimumWords: 5,
    };

    service.discoverAffixes.mockResolvedValue(SUMMARY);

    await instance.run([], options);

    expect(service.discoverAffixes).toHaveBeenCalledExactlyOnceWith(
      options,
      expect.any(Function),
    );
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Discovered"),
      undefined,
      SUMMARY,
    );
  });
});
