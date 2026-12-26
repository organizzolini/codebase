import { createMock } from "@golevelup/ts-vitest";
import { getEntityManagerToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LexemeFrequencyService } from "./lexeme-frequency.service";

import type { EntityManager } from "typeorm";

describe(LexemeFrequencyService, () => {
  const entityManager = createMock<EntityManager>();
  const providers = [
    { provide: getEntityManagerToken(), useValue: entityManager },
  ];

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LexemeFrequencyService, {
      providers,
    });

    expect(instance).toBeInstanceOf(LexemeFrequencyService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(LexemeFrequencyService, { providers });
  });

  it("recounts in one statement and logs how many changed", async () => {
    entityManager.query.mockResolvedValue([{ changed: 3 }]);
    const { instance, logger } = await buildTestingModule(
      LexemeFrequencyService,
      { providers },
    );

    await instance.refresh();

    expect(entityManager.query).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("UPDATE"),
    );
    expect(logger.info).toHaveBeenCalledWith(
      "🔢 Refreshed lemma frequencies",
      undefined,
      { changedLexemes: 3 },
    );
  });
});
