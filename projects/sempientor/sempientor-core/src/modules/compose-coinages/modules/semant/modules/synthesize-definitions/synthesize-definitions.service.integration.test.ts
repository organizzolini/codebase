import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../../../../../model/model.constants";
import { DeterministicModelService } from "../../../../../model/modules/deterministic-model/deterministic-model.service";
import { ModelRepliesService } from "../../../../../model/modules/model-replies/model-replies.service";
import { MorphemizeWordModule } from "../morphemize-word/morphemize-word.module";
import { MorphemizeWordService } from "../morphemize-word/morphemize-word.service";

import { SynthesizeDefinitionsService } from "./synthesize-definitions.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Synthetic dictionary: lemma, part of speech, glosses. */
const ENTRIES: [string, string, string[]][] = [
  ["happy", "adj", ["Feeling pleasure.", "Fortunate."]],
  ["happiness", "noun", ["The state of being happy."]],
  ["unhappy", "adj", ["Not happy."]],
];

/** Affixes: form, kind, and the definitions of their induced senses. */
const AFFIXES: [string, string, (null | string)[]][] = [
  ["un", "prefix", ["not"]],
  ["ness", "suffix", [null]],
];

describe(SynthesizeDefinitionsService, () => {
  let synthesizeDefinitionsService: SynthesizeDefinitionsService;

  let database: DatabaseTestingModule;
  let reader: MorphemizeWordService;

  /** The one value of an insert that returns `id`. */
  async function one(sql: string, parameters: unknown[]): Promise<string> {
    const rows = await database.dataSource.query<{ id: string }[]>(
      sql,
      parameters,
    );

    return rows[0]?.id ?? "";
  }

  /** Builds the lexicon, the affixes with their senses, and `unhappy` stated as `un+happy`. */
  async function seed(): Promise<void> {
    for (const [lemma, partOfSpeech, glosses] of ENTRIES) {
      const word = await one(
        `insert into words (language, lemma, part_of_speech, etymology_number)
         values ('en', $1, $2, 0) returning id`,
        [lemma, partOfSpeech],
      );

      for (const [position, gloss] of glosses.entries()) {
        await one(
          "insert into senses (word_id, position, gloss) values ($1, $2, $3) returning id",
          [word, position, gloss],
        );
      }
    }

    await one(
      "insert into morphemes (form, kind, language) values ('happy', 'root', 'en') returning id",
      [],
    );

    for (const [form, kind, definitions] of AFFIXES) {
      const morpheme = await one(
        "insert into morphemes (form, kind, language) values ($1, $2, 'en') returning id",
        [form, kind],
      );

      for (const [position, definition] of definitions.entries()) {
        await one(
          "insert into morpheme_senses (morpheme_id, position, definition, selected_parts_of_speech) values ($1, $2, $3, '{}') returning id",
          [morpheme, position, definition],
        );
      }
    }

    // `unhappy` is split as `un+happy` in its etymology: one split, listed by Wiktionary.
    await one(
      `insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
       select w.id, 0, 0, m.id, true from words w, morphemes m
        where w.lemma = 'unhappy' and m.form = 'un' and m.kind = 'prefix'
       returning word_id as id`,
      [],
    );
    await one(
      `insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
       select w.id, 0, 1, m.id, true from words w, morphemes m
        where w.lemma = 'unhappy' and m.form = 'happy' and m.kind = 'root'
       returning word_id as id`,
      [],
    );
  }

  beforeAll(async () => {
    ({ instance: synthesizeDefinitionsService } = await buildTestingModule(
      SynthesizeDefinitionsService,
      { providers: [ModelRepliesService, { provide: MODEL, useValue: {} }] },
    ));

    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [MorphemizeWordModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    reader = database.module.get(MorphemizeWordService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table morphemes, senses, words cascade",
    );
    await seed();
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
