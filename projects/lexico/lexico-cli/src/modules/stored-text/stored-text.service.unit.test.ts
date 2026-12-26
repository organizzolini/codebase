import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { StoredTextService } from "./stored-text.service";

describe(StoredTextService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(StoredTextService);

    expect(instance).toBeInstanceOf(StoredTextService);
  });

  it("drops every NUL character and nothing else", async () => {
    const { instance } = await buildTestingModule(StoredTextService);

    expect(
      instance.stripNulCharacters("\u0000arma\u0000 virum\u0000que\n"),
    ).toBe("arma virumque\n");
  });
});
