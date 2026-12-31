import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonLayoutService } from "./comparison-layout.service";

describe(ComparisonLayoutService, () => {
  let service: ComparisonLayoutService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ComparisonLayoutService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComparisonLayoutService);

    expect(instance).toBeInstanceOf(ComparisonLayoutService);
  });

  it("keeps the rows that ask for action out of a fold", () => {
    const row = { section: "Created", words: 1 };
    const rows = [
      { ...row, isOpen: true, line: "- act" },
      ...Array.from({ length: 11 }, () => ({ ...row, line: "- read" })),
    ];

    expect(service.render({ counts: "counts", rows })).toContain(
      "### Created\n\n- act\n\n<details><summary>Created (11 words)",
    );
  });

  it("skips a row too long for the limit and keeps a later one", () => {
    const rows = [
      { line: `- ${"long ".repeat(100)}`, section: "Deleted", words: 3 },
      { line: "- short", section: "Deleted", words: 1 },
    ];

    expect(
      service.render({ counts: "counts", maximumCharacters: 100, rows }),
    ).toBe(
      "## 🪙 Coinagerie\n\ncounts\n\n### Deleted\n\n- short\n\n_3 words left out to fit._",
    );
  });
});
