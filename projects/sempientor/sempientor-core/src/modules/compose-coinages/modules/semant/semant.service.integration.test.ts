import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  CheckpointerModule,
  CheckpointerService,
  GraphRunsModule,
  GraphRunsService,
} from "@codebase/inference";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MODEL } from "../../../model/model.constants";
import { DETERMINISTIC_GENERATION_MODEL } from "../../../model/modules/deterministic-model/deterministic-model.constants";
import { DeterministicModelService } from "../../../model/modules/deterministic-model/deterministic-model.service";
import { ModelFailuresService } from "../../../model/modules/model-failures/model-failures.service";
import { EscapeMarkdownService } from "../render-dictionary/modules/escape-markdown/escape-markdown.service";

import { MorphemizeWordModule } from "./modules/morphemize-word/morphemize-word.module";
import { MorphemizeWordService } from "./modules/morphemize-word/morphemize-word.service";
import { SelectReadingsService } from "./modules/select-readings/select-readings.service";
import { ReadRepliesService } from "./modules/synthesize-definitions/modules/read-replies/read-replies.service";
import { SynthesizeDefinitionsService } from "./modules/synthesize-definitions/synthesize-definitions.service";
import {
  SEMANT_NOTES,
  SEMANT_READING_KEYS,
  SEMANT_RESULT_KEYS,
  SEMANT_SYNTHESIS_KEYS,
  SemantModelError,
} from "./semant.constants";
import { SemantService } from "./semant.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { MockInstance } from "vitest";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Synthetic dictionary: lemma, part of speech, glosses. */
const ENTRIES: [string, string, string[]][] = [
  ["happy", "adj", ["Feeling pleasure.", "Fortunate."]],
  ["happiness", "noun", ["The state of being happy."]],
  ["unhappy", "adj", ["Not happy."]],
];

/** Discovered affixes: form, kind, and the definitions of their induced senses. */
const AFFIXES: [string, string, (null | string)[]][] = [
  ["un", "prefix", ["not"]],
  ["ness", "suffix", [null]],
];

/** What the model said about the two readings of `unhappiness`. */
const REPLY = {
  sequences: [
    {
      alternatives: ["Misery."],
      commentary: "Un reverses happy, and ness makes a state of the quality.",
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
};

describe(SemantService, () => {
  let synthesizeDefinitionsService: SynthesizeDefinitionsService;
  let selectReadingsService: SelectReadingsService;

  let database: DatabaseTestingModule;
  let morphemizer: MorphemizeWordService;
  let graphRuns: GraphRunsService;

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

  /** The service over the database and a deterministic model that replays `responses`. */
  function serviceWith(responses: Record<string, unknown> = {}): {
    generate: MockInstance<DeterministicModelService["generateStructured"]>;
    service: SemantService;
  } {
    const model = new DeterministicModelService({ responses });
    const generate = vi.spyOn(model, "generateStructured");

    return {
      generate,
      service: new SemantService(
        morphemizer,
        new SelectReadingsService(new EscapeMarkdownService()),
        new SynthesizeDefinitionsService(model, new ReadRepliesService()),
        graphRuns,
        new ModelFailuresService(),
      ),
    };
  }

  /** The reply the model gave, keyed by the prompt `word` would send for its first `limit` readings. */
  async function replayFor(
    word: string,
    limit: number,
  ): Promise<Record<string, unknown>> {
    const { sequences } = await morphemizer.morphemizeWord({ limit, word });

    return {
      [synthesizeDefinitionsService.synthesisPrompt(word, sequences)]: REPLY,
    };
  }

  beforeAll(async () => {
    ({ instance: synthesizeDefinitionsService } = await buildTestingModule(
      SynthesizeDefinitionsService,
      { providers: [ReadRepliesService, { provide: MODEL, useValue: {} }] },
    ));
    ({ instance: selectReadingsService } = await buildTestingModule(
      SelectReadingsService,
      { providers: [EscapeMarkdownService] },
    ));

    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        CheckpointerModule.forRoot({ project: "sempientor" }),
        MorphemizeWordModule,
        GraphRunsModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    morphemizer = database.module.get(MorphemizeWordService);
    graphRuns = database.module.get(GraphRunsService);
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

  it("returns an attested word's dictionary definitions and calls no model", async () => {
    const { generate, service } = serviceWith();
    const result = await service.semant({ word: "happy" });

    expect(generate).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      attested: true,
      source: "dictionary",
      word: "happy",
    });
    expect(result.dictionary).toStrictEqual([
      {
        etymologyNumber: 0,
        partOfSpeech: "adj",
        senses: [
          { examples: [], gloss: "Feeling pleasure.", position: 0 },
          { examples: [], gloss: "Fortunate.", position: 1 },
        ],
      },
    ]);
    expect(result.readings).toHaveLength(1);
    expect(result.readings[0]?.morphemes.map(({ form }) => form)).toStrictEqual(
      ["happy"],
    );
  });

  it("forces synthesis for an attested word from its other readings, leaving out the word itself", async () => {
    const { sequences } = await morphemizer.morphemizeWord({
      limit: 3,
      word: "happiness",
    });
    const selectReadings = new SelectReadingsService(
      new EscapeMarkdownService(),
    );
    const others = sequences.filter(
      ({ morphemes }) =>
        !selectReadings.isWholeWord({
          affixUsage: 0,
          morphemes,
          stated: false,
        }),
    );
    const { generate, service } = serviceWith({
      [synthesizeDefinitionsService.synthesisPrompt("happiness", others)]:
        REPLY,
    });
    const result = await service.semant({
      includeDictionary: false,
      word: "happiness",
    });

    expect(others.length).toBeLessThan(sequences.length);
    expect(generate).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      attested: true,
      dictionary: null,
      note: SEMANT_NOTES.dropped,
      source: "synthesis",
    });
    expect(
      result.readings.map(({ morphemes }) =>
        morphemes.map(({ form }) => form).join("+"),
      ),
    ).toStrictEqual(["happy+ness"]);
  });

  it("still has a reading to infer from when forcing an attested word with a limit of one", async () => {
    const { sequences } = await morphemizer.morphemizeWord({
      limit: 3,
      word: "happiness",
    });
    const selectReadings = new SelectReadingsService(
      new EscapeMarkdownService(),
    );
    const others = sequences.filter(
      ({ morphemes }) =>
        !selectReadings.isWholeWord({
          affixUsage: 0,
          morphemes,
          stated: false,
        }),
    );
    const { service } = serviceWith({
      [synthesizeDefinitionsService.synthesisPrompt(
        "happiness",
        others.slice(0, 1),
      )]: REPLY,
    });
    const result = await service.semant({
      includeDictionary: false,
      limit: 1,
      word: "happiness",
    });

    expect(result.source).toBe("synthesis");
    expect(result.readings).toHaveLength(1);
    expect(result.sequencesFound).toBe(others.length);
  });

  it("says forcing a word with no reading but itself inferred nothing, without calling the model", async () => {
    const { generate, service } = serviceWith();
    const result = await service.semant({
      includeDictionary: false,
      word: "happy",
    });

    expect(generate).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      attested: true,
      note: SEMANT_NOTES.none,
      readings: [],
      source: "none",
    });
  });

  it("renders the same JSON keys in the same order for every source", async () => {
    const dictionary = await serviceWith().service.semant({ word: "happy" });
    const synthesis = await serviceWith(
      await replayFor("unhappiness", 2),
    ).service.semant({ limit: 2, word: "unhappiness" });
    const none = await serviceWith().service.semant({ word: "zzz" });

    for (const result of [dictionary, synthesis, none]) {
      const parsed = JSON.parse(
        selectReadingsService.renderSemant(result, "json"),
      ) as Record<string, unknown>;

      expect(Object.keys(parsed)).toStrictEqual([...SEMANT_RESULT_KEYS]);
    }

    const reading = (
      JSON.parse(selectReadingsService.renderSemant(synthesis, "json")) as {
        readings: Record<string, unknown>[];
      }
    ).readings[0];

    expect(Object.keys(reading ?? {})).toStrictEqual([...SEMANT_READING_KEYS]);
    expect(Object.keys(reading?.["synthesis"] ?? {})).toStrictEqual([
      ...SEMANT_SYNTHESIS_KEYS,
    ]);
  });

  it("synthesizes a word the dictionary lacks from its morphemes, within the limit", async () => {
    const { generate, service } = serviceWith(
      await replayFor("unhappiness", 2),
    );
    const result = await service.semant({ limit: 2, word: "unhappiness" });

    expect(generate).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({
      attested: false,
      dictionary: null,
      model: DETERMINISTIC_GENERATION_MODEL,
      quotaExhausted: false,
      requests: 1,
      source: "synthesis",
      word: "unhappiness",
    });
    expect(result.readings).toHaveLength(2);
    expect(
      result.readings.map(({ morphemes }) =>
        morphemes.map(({ form }) => form).join("+"),
      ),
    ).toStrictEqual(["un+happiness", "unhappy+ness"]);
    expect(result.readings.map(({ sequence }) => sequence)).toStrictEqual([
      1, 2,
    ]);
    expect(result.readings[0]?.synthesis).toMatchObject({
      alternatives: ["Misery."],
      primary: "The state of not being happy.",
    });
    expect(result.readings[0]?.morphemes[0]?.senses).toMatchObject([
      { definition: "not", source: "induced" },
    ]);
  });

  it("pages the readings: --offset skips the first ones, numbers the rest on and repeats none", async () => {
    const { sequences } = await morphemizer.morphemizeWord({
      limit: 3,
      word: "unhappiness",
    });
    const { service } = serviceWith({
      [synthesizeDefinitionsService.synthesisPrompt(
        "unhappiness",
        sequences.slice(0, 2),
      )]: REPLY,
      [synthesizeDefinitionsService.synthesisPrompt(
        "unhappiness",
        sequences.slice(2),
      )]: REPLY,
    });
    const forms = (
      result: Awaited<ReturnType<typeof service.semant>>,
    ): string[] =>
      result.readings.map(({ morphemes }) =>
        morphemes.map(({ form }) => form).join("+"),
      );
    const first = await service.semant({
      limit: 2,
      offset: 0,
      word: "unhappiness",
    });
    const next = await service.semant({
      limit: 2,
      offset: 2,
      word: "unhappiness",
    });

    expect(forms(first)).toStrictEqual(["un+happiness", "unhappy+ness"]);
    expect(first).toMatchObject({ sequencesFound: 3, truncated: true });
    expect(forms(next)).toStrictEqual(["un+happy+ness"]);
    expect(next.readings.map(({ sequence }) => sequence)).toStrictEqual([3]);
    expect(next).toMatchObject({ sequencesFound: 3, truncated: false });
  });

  it("reads a word of two discovered affixes as every reading its affixes make, none of them stated", async () => {
    const { sequences, sequencesFound } = await morphemizer.morphemizeWord({
      limit: 3,
      word: "unhappiness",
    });
    const { service } = serviceWith({
      [synthesizeDefinitionsService.synthesisPrompt("unhappiness", sequences)]:
        REPLY,
    });
    const result = await service.semant({ limit: 3, word: "unhappiness" });

    expect(sequencesFound).toBe(3);
    expect(
      result.readings.map(({ morphemes }) =>
        morphemes.map(({ form, kind }) => `${kind}:${form}`).join("+"),
      ),
    ).toStrictEqual([
      "prefix:un+root:happiness",
      "root:unhappy+suffix:ness",
      "prefix:un+root:happy+suffix:ness",
    ]);
    expect(result.readings.some(({ stated }) => stated)).toBe(false);
  });

  it("gives the same result and the same text on every run", async () => {
    const responses = await replayFor("unhappiness", 2);
    const first = await serviceWith(responses).service.semant({
      limit: 2,
      word: "unhappiness",
    });
    const second = await serviceWith(responses).service.semant({
      limit: 2,
      word: "unhappiness",
    });

    expect(second).toStrictEqual(first);
    expect(selectReadingsService.renderSemant(second, "json")).toBe(
      selectReadingsService.renderSemant(first, "json"),
    );
    expect(selectReadingsService.renderSemant(second, "markdown")).toBe(
      selectReadingsService.renderSemant(first, "markdown"),
    );
  });

  it("keeps a reading the model left out and says why", async () => {
    const { sequences } = await morphemizer.morphemizeWord({
      limit: 2,
      word: "unhappiness",
    });
    const { service } = serviceWith({
      [synthesizeDefinitionsService.synthesisPrompt("unhappiness", sequences)]:
        {
          sequences: [REPLY.sequences[0]],
        },
    });
    const result = await service.semant({ limit: 2, word: "unhappiness" });

    expect(
      result.readings.map(({ synthesis }) => synthesis !== null),
    ).toStrictEqual([true, false]);
    expect(result.readings[1]?.failure).toBe(
      "The reply gave nothing for the sequence",
    );
  });

  it("says a word the lexicon cannot read has no reading, without calling the model", async () => {
    const { generate, service } = serviceWith();
    const result = await service.semant({ word: "zzz" });

    expect(generate).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      attested: false,
      readings: [],
      source: "none",
    });
  });

  it("reads the word splits with the legacy affix tables emptied, and records the query in one new thread", async () => {
    expect.hasAssertions();

    const { schema } = database.module.get(CheckpointerService).connection();
    const threads = async (): Promise<number> => {
      const [row] = await database.dataSource.query<{ count: string }[]>(
        `select count(distinct thread_id) as count from "${schema}".checkpoints`,
      );

      return Number(row?.count);
    };
    const shape = (
      readings: readonly {
        morphemes: readonly { form: string; kind: string }[];
        stated: boolean;
      }[],
    ): unknown[] =>
      readings.map(({ morphemes, stated }) => [
        morphemes.map(({ form, kind }) => `${kind}:${form}`).join("+"),
        stated,
      ]);
    const before = await morphemizer.morphemizeWord({
      limit: 3,
      word: "unhappiness",
    });
    const statedBefore = await morphemizer.morphemizeWord({
      limit: 3,
      word: "unhappy",
    });

    const threadsBefore = await threads();
    const result = await serviceWith().service.semant({ word: "unhappy" });

    expect(shape(result.readings)).toStrictEqual(shape(statedBefore.sequences));
    expect(result.readings[0]?.stated).toBe(true);

    const after = await morphemizer.morphemizeWord({
      limit: 3,
      word: "unhappiness",
    });

    expect(shape(after.sequences)).toStrictEqual(shape(before.sequences));
    await expect(threads()).resolves.toBe(threadsBefore + 1);
  });

  it("throws a typed model error when the model has no reply, naming the cause", async () => {
    const { service } = serviceWith();
    const error: unknown = await service
      .semant({ word: "unhappiness" })
      .catch((error_: unknown) => error_);

    expect(error).toBeInstanceOf(SemantModelError);
  });
});
