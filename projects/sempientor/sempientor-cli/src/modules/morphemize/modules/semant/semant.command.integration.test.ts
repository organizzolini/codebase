import { Test } from "@nestjs/testing";
import { CommandRunnerModule, CommandRunnerService } from "nest-commander";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_MODEL,
  SempientorDeterministicModelService,
} from "@codebase/sempientor-core";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { captureStandardOutput } from "../../../../../testing/standard-output";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { SempientorModelResult } from "@codebase/sempientor-core";
import type { Type } from "@nestjs/common";
import type { z } from "zod";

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

/** The model's reply to any prompt about `unhappiness`. */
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

/** The deterministic model with a captured reply for any prompt, counting the requests. */
class RepliedModel extends SempientorDeterministicModelService {
  requests = 0;

  override async generateStructured<Output extends Record<string, unknown>>(
    _tier: Parameters<
      SempientorDeterministicModelService["generateStructured"]
    >[0],
    schema: z.ZodType<Output>,
  ): Promise<SempientorModelResult<Output>> {
    this.requests += 1;

    const reply = await Promise.resolve(REPLY);

    return {
      output: schema.parse(reply),
      usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    };
  }
}

/** The application module, imported after the environment is set. */
let SempientorCliModule: Type<unknown>;
let database: DatabaseTestingModule;

/** What one command run printed and what its service error handler received. */
interface CommandResult {
  /** What nest-commander handed its service error handler, which `main` turns into exit code 1. */
  readonly failures: readonly Error[];

  /** Everything the command wrote to standard output. */
  readonly output: string;
}

/** The one value of an insert that returns `id`. */
async function one(sql: string, parameters: unknown[]): Promise<string> {
  const rows = await database.dataSource.query<{ id: string }[]>(
    sql,
    parameters,
  );

  return rows[0]?.id ?? "";
}

/**
 * Runs a command through the real application module and runner, capturing its
 * output; the model, if given, replaces the one bound to OpenRouter.
 */
async function runCommand(
  argumentsList: readonly string[],
  model?: RepliedModel,
): Promise<CommandResult> {
  const failures: Error[] = [];
  const builder = Test.createTestingModule({
    imports: [
      CommandRunnerModule.forModule(SempientorCliModule, {
        abortOnError: false,
        errorHandler: (error: Error) => {
          failures.push(error);
        },
        serviceErrorHandler: (error: Error) => {
          failures.push(error);
        },
      }),
    ],
  });
  const compiled = await (
    model === undefined
      ? builder
      : builder.overrideProvider(SEMPIENTOR_MODEL).useValue(model)
  ).compile();
  const application = await compiled.init();

  try {
    const output = await captureStandardOutput(async () =>
      application
        .get(CommandRunnerService)
        .run(["node", "sempientor-cli", ...argumentsList]),
    );

    return { failures, output };
  } finally {
    await application.close();
  }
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
    "insert into morpheme_forms (form, kind, language) values ('happy', 'root', 'en') returning id",
    [],
  );

  for (const [form, kind, definitions] of AFFIXES) {
    // A morpheme_senses row keeps its legacy affix until Task 16 drops the column.
    const affix = await one(
      "insert into affixes (form, kind, language) values ($1, $2, 'en') returning id",
      [form, kind],
    );
    const morpheme = await one(
      "insert into morpheme_forms (form, kind, language) values ($1, $2, 'en') returning id",
      [form, kind],
    );

    for (const [position, definition] of definitions.entries()) {
      await one(
        "insert into morpheme_senses (affix_id, morpheme_id, position, definition) values ($1, $2, $3, $4) returning id",
        [affix, morpheme, position, definition],
      );
    }
  }

  // `unhappy` is split as `un+happy` in its etymology: one split, listed by Wiktionary.
  await one(
    `insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
     select w.id, 0, 0, m.id, true from words w, morpheme_forms m
      where w.lemma = 'unhappy' and m.form = 'un' and m.kind = 'prefix'
     returning word_id as id`,
    [],
  );
  await one(
    `insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
     select w.id, 0, 1, m.id, true from words w, morpheme_forms m
      where w.lemma = 'unhappy' and m.form = 'happy' and m.kind = 'root'
     returning word_id as id`,
    [],
  );
}

/** Runs `semant` with the arguments through the real application, the model replaced by `model`. */
async function semant(
  argumentsList: string[],
  model: RepliedModel = new RepliedModel(),
): ReturnType<typeof runCommand> {
  return runCommand(["semant", ...argumentsList], model);
}

describe("sempientor-cli semant", () => {
  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    await seed();
    ({ SempientorCliModule } =
      await import("../../../../sempientor-cli.module"));
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  it("prints an attested word's dictionary definitions as Markdown without calling the model", async () => {
    const model = new RepliedModel();
    const { failures, output } = await semant(["happy"], model);

    expect(failures).toStrictEqual([]);
    expect(model.requests).toBe(0);
    expect(output).toContain("# happy\n");
    expect(output).toContain("- Source: dictionary definitions");
    expect(output).toContain(
      "### adj (etymology 0)\n\n1. Feeling pleasure.\n2. Fortunate.",
    );
    expect(output).toContain("## Reading 1: happy");
  });

  it("infers an attested word from its other readings when --no-include-dictionary forces it", async () => {
    const model = new RepliedModel();
    const { failures, output } = await semant(
      ["happiness", "--no-include-dictionary"],
      model,
    );

    expect(failures).toStrictEqual([]);
    expect(model.requests).toBe(1);
    expect(output).toContain("- Source: inferred from the morphemes");
    expect(output).toContain("- Note: The reading of the word as itself");
    expect(output).toContain("## Reading 1: happy + ness");
    expect(output).not.toContain("## Reading 2");
    expect(output).not.toContain("## Dictionary");
  });

  it("still infers from the other reading when forcing an attested word with --limit 1", async () => {
    const model = new RepliedModel();
    const { failures, output } = await semant(
      ["happiness", "--no-include-dictionary", "--limit", "1"],
      model,
    );

    expect(failures).toStrictEqual([]);
    expect(model.requests).toBe(1);
    expect(output).toContain("## Reading 1: happy + ness");
    expect(output).not.toContain("Source: none");
  });

  it("says forcing a word with no reading but itself inferred nothing", async () => {
    const model = new RepliedModel();
    const { failures, output } = await semant(
      ["happy", "--no-include-dictionary"],
      model,
    );

    expect(failures).toStrictEqual([]);
    expect(model.requests).toBe(0);
    expect(output).toContain("- Source: none, the word cannot be morphemized");
    expect(output).toContain(
      "- Note: The word has no reading other than itself",
    );
  });

  it("takes --include-dictionary as the default stated", async () => {
    const model = new RepliedModel();
    const { failures, output } = await semant(
      ["happy", "--include-dictionary"],
      model,
    );

    expect(failures).toStrictEqual([]);
    expect(model.requests).toBe(0);
    expect(output).toContain("## Dictionary");
  });

  it("infers a word the dictionary lacks, from its morphemes, and prints every field as JSON", async () => {
    const model = new RepliedModel();
    const { failures, output } = await semant(
      ["unhappiness", "--format=json", "--limit", "2"],
      model,
    );
    const result = JSON.parse(output) as {
      readings: {
        morphemes: { form: string }[];
        sequence: number;
        synthesis: { alternatives: string[]; primary: string };
      }[];
      source: string;
    };

    expect(failures).toStrictEqual([]);
    expect(model.requests).toBe(1);
    expect(Object.keys(JSON.parse(output) as object)).toStrictEqual([
      "word",
      "language",
      "attested",
      "includeDictionary",
      "source",
      "note",
      "dictionary",
      "readings",
      "sequencesFound",
      "truncated",
      "model",
      "version",
      "requests",
      "quotaExhausted",
    ]);
    expect(result.source).toBe("synthesis");
    expect(result.readings.map(({ sequence }) => sequence)).toStrictEqual([
      1, 2,
    ]);
    expect(
      result.readings.map(({ morphemes }) =>
        morphemes.map(({ form }) => form).join("+"),
      ),
    ).toStrictEqual(["un+happiness", "unhappy+ness"]);
    expect(result.readings[0]?.synthesis).toMatchObject({
      alternatives: ["Misery."],
      primary: "The state of not being happy.",
    });
  });

  it("says a word that cannot be morphemized has no reading and exits cleanly", async () => {
    const model = new RepliedModel();
    const { failures, output } = await semant(["zzz"], model);

    expect(failures).toStrictEqual([]);
    expect(model.requests).toBe(0);
    expect(output).toContain("- Source: none, the word cannot be morphemized");
  });

  it.each([
    [["--format", "yaml"], '--format must be markdown or json, not "yaml".'],
    [
      ["--limit", "7abc"],
      '--limit needs a whole number from 1 to 10, not "7abc".',
    ],
    [["--limit", "11"], '--limit needs a whole number from 1 to 10, not "11".'],
  ])("refuses %j before reading anything", async (flags, message) => {
    const { failures, output } = await semant(["happy", ...flags]);

    expect(failures.map((error) => error.message)).toStrictEqual([message]);
    expect(output).toBe("");
  });

  it("refuses a word that is not letters, in plain lines", async () => {
    const { failures, output } = await semant(["7up"]);

    expect(failures).toHaveLength(1);
    expect(failures[0]?.message).toMatch(/^Cannot read the request: /u);
    expect(output).toBe("");
  });

  it("names the variables to set when a definition must be inferred without a model configured", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", undefined);
    vi.stubEnv("OPENROUTER_MODEL", undefined);

    try {
      const { failures, output } = await runCommand(["semant", "unhappiness"]);

      expect(failures.map((error) => error.message)).toStrictEqual([
        expect.stringContaining("set OPENROUTER_API_KEY and OPENROUTER_MODEL"),
      ]);
      expect(output).toBe("");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("answers an attested word from the dictionary with no model configured", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", undefined);
    vi.stubEnv("OPENROUTER_MODEL", undefined);

    try {
      const { failures, output } = await runCommand(["semant", "happy"]);

      expect(failures).toStrictEqual([]);
      expect(output).toContain("## Dictionary");
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
