import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReconciliationService } from "./reconciliation.service";

describe(ReconciliationService, () => {
  let service: ReconciliationService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ReconciliationService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReconciliationService);

    expect(instance).toBeInstanceOf(ReconciliationService);
  });

  it.each([
    ["agreement", ["alpha", "beta"], ["alpha", "beta"], [], []],
    [
      "missing words",
      ["alpha", "beta", "gamma"],
      ["beta"],
      ["alpha", "gamma"],
      [],
    ],
    ["stale words", ["beta"], ["zeta", "beta", "alpha"], [], ["alpha", "zeta"]],
    ["an empty glossary", ["alpha"], [], ["alpha"], []],
    ["an empty vocabulary", [], ["alpha"], [], ["alpha"]],
  ])("finds the disagreement of %s", (_case, words, listed, missing, stale) => {
    const glossary = new Map(listed.map((word) => [word, "defined"]));

    expect(service.findDisagreement(words, glossary)).toStrictEqual({
      missing,
      stale,
    });
  });

  it("never counts an empty definition as a disagreement", () => {
    expect(
      service.findDisagreement(["alpha"], new Map([["alpha", ""]])),
    ).toStrictEqual({
      missing: [],
      stale: [],
    });
  });

  it("reconciles a glossary to the vocabulary, keeping every definition still in use", () => {
    // Listed out of order on purpose: reconciling sorts.
    const unsorted: [string, string][] = [
      ["gamma", "Gone."],
      ["beta", "Second.\n  Continued."],
      ["alpha", ""],
    ];
    const reconciled = service.reconcile(
      ["alpha", "beta", "delta"],
      new Map(unsorted),
    );

    expect([...reconciled]).toStrictEqual([
      ["alpha", ""],
      ["beta", "Second.\n  Continued."],
      ["delta", ""],
    ]);
  });
});
