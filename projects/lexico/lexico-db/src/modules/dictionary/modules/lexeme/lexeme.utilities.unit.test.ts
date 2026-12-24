import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { refreshLexemeFrequencies } from "./lexeme.utilities";

import type { EntityManager } from "typeorm";

describe(refreshLexemeFrequencies, () => {
  it("recounts in one statement and returns how many lemmas changed", async () => {
    const manager = createMock<EntityManager>();
    manager.query.mockResolvedValue([{ changed: 3 }]);

    await expect(refreshLexemeFrequencies(manager)).resolves.toBe(3);
    expect(manager.query).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("UPDATE"),
    );
  });
});
