import { createMock } from "@golevelup/ts-vitest";
import { getEntityManagerToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { refreshLexemeFrequencies } from "@codebase/lexico-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LexemeFrequencyService } from "./lexeme-frequency.service";

import type * as LexicoDatabase from "@codebase/lexico-db";
import type * as Testing from "@codebase/testing";
import type { EntityManager } from "typeorm";

vi.mock("@codebase/lexico-db", async (importOriginal) => {
  const { mockPartially } =
    await vi.importActual<typeof Testing>("@codebase/testing");

  return mockPartially(await importOriginal<typeof LexicoDatabase>(), {
    refreshLexemeFrequencies: vi.fn<typeof refreshLexemeFrequencies>(),
  });
});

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

  it("recounts the lemma frequencies and logs how many changed", async () => {
    vi.mocked(refreshLexemeFrequencies).mockResolvedValue(3);
    const { instance, logger } = await buildTestingModule(
      LexemeFrequencyService,
      { providers },
    );

    await instance.refresh();

    expect(refreshLexemeFrequencies).toHaveBeenCalledExactlyOnceWith(
      entityManager,
    );
    expect(logger.info).toHaveBeenCalledWith(
      "🔢 Refreshed lemma frequencies",
      undefined,
      { changedLexemes: 3 },
    );
  });
});
