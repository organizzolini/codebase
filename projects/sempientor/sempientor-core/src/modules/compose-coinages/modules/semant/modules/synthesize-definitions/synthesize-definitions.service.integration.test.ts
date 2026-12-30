import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS,
  startSempientorDatabase,
} from "../../../../../../../testing/database/sempientor-database";
import { seedUnhappy } from "../../../../../../../testing/database/unhappy-lexicon";
import { MODEL } from "../../../../../model/model.constants";
import { DeterministicModelService } from "../../../../../model/modules/deterministic-model/deterministic-model.service";
import { ModelRepliesService } from "../../../../../model/modules/model-replies/model-replies.service";
import { MorphemizeWordModule } from "../morphemize-word/morphemize-word.module";
import { MorphemizeWordService } from "../morphemize-word/morphemize-word.service";

import { SynthesizeDefinitionsService } from "./synthesize-definitions.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

describe(SynthesizeDefinitionsService, () => {
  let synthesizeDefinitionsService: SynthesizeDefinitionsService;

  let database: DatabaseTestingModule;
  let reader: MorphemizeWordService;

  beforeAll(async () => {
    ({ instance: synthesizeDefinitionsService } = await buildTestingModule(
      SynthesizeDefinitionsService,
      { providers: [ModelRepliesService, { provide: MODEL, useValue: {} }] },
    ));

    database = await startSempientorDatabase(MorphemizeWordModule);
    reader = database.module.get(MorphemizeWordService);
  }, SEMPIENTOR_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table morphemes, senses, words cascade",
    );
    await seedUnhappy(database);
  });

  afterAll(async () => {
    await database.close();
  });

  it("synthesizes from the morphemes and senses the database gave, through the deterministic model", async () => {
    const morphemized = await reader.morphemizeWord({
      limit: 2,
      word: "unhappiness",
    });
    const prompt = synthesizeDefinitionsService.synthesisPrompt(
      "unhappiness",
      morphemized.sequences,
    );
    const model = new DeterministicModelService({
      responses: {
        [prompt]: {
          sequences: [
            {
              alternatives: ["Misery."],
              commentary:
                "Un reverses happy, and ness makes a state of the quality.",
              partOfSpeech: "noun",
              primary: "The state of not being happy.",
              sequence: 1,
            },
            {
              alternatives: [],
              commentary: "The state of being unhappy.",
              partOfSpeech: "noun",
              primary: "Unhappy as a condition.",
              sequence: 2,
            },
          ],
        },
      },
    });
    const generate = vi.spyOn(model, "generateStructured");
    const service = new SynthesizeDefinitionsService(
      model,
      new ModelRepliesService(),
    );
    const result = await service.synthesizeDefinitions({
      sequences: morphemized.sequences,
      word: "unhappiness",
    });

    expect(prompt).toContain("- not (0 attested uses)");
    expect(prompt).toContain("- (noun) The state of being happy.");
    expect(prompt).toContain("- no definition induced (0 attested uses)");
    expect(generate).toHaveBeenCalledTimes(1);
    expect(result.failed).toStrictEqual([]);
    expect(result.synthesized.map(({ primary }) => primary)).toStrictEqual([
      "The state of not being happy.",
      "Unhappy as a condition.",
    ]);
  });

  it("sends no request for a word the lexicon cannot read", async () => {
    const morphemized = await reader.morphemizeWord({ word: "tree" });
    const model = new DeterministicModelService();
    const generate = vi.spyOn(model, "generateStructured");
    const result = await new SynthesizeDefinitionsService(
      model,
      new ModelRepliesService(),
    ).synthesizeDefinitions({
      sequences: morphemized.sequences,
      word: "tree",
    });

    expect(result.outcome).toBe("no-sequences");
    expect(generate).not.toHaveBeenCalled();
  });
});
