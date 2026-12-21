import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { HistoricalCorpusService } from "./historical-corpus.service";

import type { CorpusEntry } from "../../corpus.types";

describe(HistoricalCorpusService, () => {
  let entries: readonly CorpusEntry[];

  beforeAll(async () => {
    const { instance } = await buildTestingModule(HistoricalCorpusService);

    entries = instance.entries();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(HistoricalCorpusService);

    expect(instance).toBeInstanceOf(HistoricalCorpusService);
  });

  it("reads every line into an entry of its rows, columns, and Code", () => {
    expect(entries[0]).toStrictEqual({
      code: "23333333563333335cc633335cccc6335cccccc61ccccccca39ccccca3339ccca333339ca33333339",
      columns: 9,
      rows: 9,
    });
    expect(entries).toHaveLength(1245);
  });

  it("keeps every Code unique", () => {
    expect(new Set(entries.map((entry) => entry.code)).size).toBe(
      entries.length,
    );
  });

  it("throws on a malformed line", async () => {
    expect.hasAssertions();

    vi.resetModules();
    vi.doMock("./historical-corpus-1.constants", () => ({
      HISTORICAL_CORPUS_1: ["9 by 9 2333"],
    }));
    const { HistoricalCorpusService: Mocked } =
      await import("./historical-corpus.service");

    await expect(buildTestingModule(Mocked)).rejects.toThrow(
      'malformed historical corpus line "9 by 9 2333"',
    );

    vi.doUnmock("./historical-corpus-1.constants");
  });
});
