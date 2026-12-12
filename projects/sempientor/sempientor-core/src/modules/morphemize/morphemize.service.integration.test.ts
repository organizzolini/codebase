import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  IngestionCheckpoint,
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { IngestionModule } from "../ingestion/ingestion.module";
import { IngestionService } from "../ingestion/ingestion.service";

import { MorphemizeModule } from "./morphemize.module";
import { MorphemizeService } from "./morphemize.service";

import type { LineChunks } from "../resumable-lines/resumable-lines.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The ingestion fixture and the genuine entries added for morphemization. */
const FIXTURES = path.join(import.meta.dirname, "../../../testing/fixtures");
const LEXICON_ENTRIES = 41;

/** What `morphemize` makes of the fixture: seven decomposed words, the rest unmorphemized. */
const FIXTURE_DECOMPOSED = 7;
const FIXTURE_PARTS = 14;

/** The reading of a word as `[position, form, kind]` triples. */
type Reading = [number, string, string][];

describe(MorphemizeService, () => {
  let database: DatabaseTestingModule;
  let lexicon: IngestionService;
  let lexiconLines: string[];
  let morphemize: MorphemizeService;

  /** The lines of a fixture file. */
  async function readLines(file: string): Promise<string[]> {
    const text = await readFile(path.join(FIXTURES, file), "utf8");

    return text.split("\n").filter(Boolean);
  }

  /** A stream of `lines`, optionally failing once `failAfter` lines were delivered. */
  function streamOf(
    lines: string[],
    failAfter = Number.POSITIVE_INFINITY,
  ): LineChunks {
    function* generate(): Generator<string> {
      for (const [index, line] of lines.entries()) {
        if (index >= failAfter) {
          throw new Error("The connection was lost.");
        }

        yield `${line}\n`;
      }
    }

    return Readable.from(generate());
  }

  /** The fixture line of an entry, its templates replaced by `templates`. */
  function withTemplates(
    word: string,
    partOfSpeech: string,
    templates: unknown[],
  ): string {
    const line = lexiconLines.find((candidate) => {
      const entry = JSON.parse(candidate) as Record<string, unknown>;

      return entry["word"] === word && entry["pos"] === partOfSpeech;
    });
    const entry = JSON.parse(line ?? "{}") as Record<string, unknown>;

    return JSON.stringify({ ...entry, etymology_templates: templates });
  }

  /** An `affix` template of `parts`. */
  function affix(...parts: string[]): unknown {
    return {
      args: {
        "1": "en",
        ...Object.fromEntries(
          parts.map((part, index) => [String(index + 2), part]),
        ),
      },
      name: "affix",
    };
  }

  /** The readings of a word, by alternative, as ordered triples. */
  async function readingsOf(
    lemma: string,
    partOfSpeech: string,
    etymologyNumber = 0,
  ): Promise<{ parts: Reading; status: string }[]> {
    const rows = await database.dataSource.query<
      {
        alternative: number;
        form: null | string;
        kind: null | string;
        position: null | number;
        status: string;
      }[]
    >(
      `select m.alternative, m.status, p.position, e.form, e.kind
         from morphemizations m
         join words w on w.id = m.word_id
         left join morphemization_parts p on p.morphemization_id = m.id
         left join morphemes e on e.id = p.morpheme_id
        where w.lemma = $1 and w.part_of_speech = $2 and w.etymology_number = $3
        order by m.alternative, p.position`,
      [lemma, partOfSpeech, etymologyNumber],
    );
    const byAlternative = new Map<number, { parts: Reading; status: string }>();

    for (const { alternative, form, kind, position, status } of rows) {
      const reading = byAlternative.get(alternative) ?? { parts: [], status };

      if (position !== null) {
        reading.parts.push([position, form ?? "", kind ?? ""]);
      }

      byAlternative.set(alternative, reading);
    }

    return [...byAlternative.values()];
  }

  /** The row count of one table. */
  async function countOf(table: string): Promise<number> {
    const rows = await database.dataSource.query<{ count: string }[]>(
      `select count(*) as count from ${table}`,
    );

    return Number(rows[0]?.count);
  }

  beforeAll(async () => {
    lexiconLines = [
      ...(await readLines("english-lexicon.jsonl")),
      ...(await readLines("morphemization-lexicon.jsonl")),
    ];
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [IngestionModule, MorphemizeModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    lexicon = database.module.get(IngestionService);
    morphemize = database.module.get(MorphemizeService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table ingestion_checkpoints, affixes, morphemes, senses, pronunciations, words cascade",
    );
    await lexicon.ingest({
      identity: "lexicon",
      stream: streamOf(lexiconLines),
    });
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("morphemizes the fixture words into their ordered morphemes and says what it did", async () => {
    expect.hasAssertions();

    const summary = await morphemize.morphemize({
      batchSize: 7,
      identity: "lexicon",
      stream: streamOf(lexiconLines),
    });

    expect(summary).toStrictEqual({
      decomposed: FIXTURE_DECOMPOSED,
      entriesRead: LEXICON_ENTRIES,
      linesRead: LEXICON_ENTRIES,
      malformed: 0,
      morphemizationsWritten: LEXICON_ENTRIES,
      otherLanguage: 0,
      partsWritten: FIXTURE_PARTS,
      resumedFrom: 0,
      unmatched: 0,
      unmorphemized: LEXICON_ENTRIES - FIXTURE_DECOMPOSED,
    });
    await expect(readingsOf("undoable", "adj", 1)).resolves.toStrictEqual([
      {
        parts: [
          [0, "un", "prefix"],
          [1, "doable", "root"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(readingsOf("undoable", "adj", 2)).resolves.toStrictEqual([
      {
        parts: [
          [0, "undo", "root"],
          [1, "able", "suffix"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(readingsOf("unhappy", "noun")).resolves.toStrictEqual([
      {
        parts: [
          [0, "un", "prefix"],
          [1, "happy", "root"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(readingsOf("abolitionist", "adj")).resolves.toStrictEqual([
      {
        parts: [
          [0, "abolition", "root"],
          [1, "ist", "suffix"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(readingsOf("anglophone", "noun")).resolves.toStrictEqual([
      {
        parts: [
          [0, "anglo", "prefix"],
          [1, "phone", "suffix"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(readingsOf("blackboard", "noun")).resolves.toStrictEqual([
      {
        parts: [
          [0, "black", "root"],
          [1, "board", "root"],
        ],
        status: "decomposed",
      },
    ]);
  });

  it("records each prefix and suffix as an attested affix that shares the morpheme's id", async () => {
    expect.hasAssertions();

    await morphemize.morphemize({
      identity: "lexicon",
      stream: streamOf(lexiconLines),
    });

    const rows = await database.dataSource.query<
      { attested: boolean; form: string; kind: string; sameId: boolean }[]
    >(
      `select a.form, a.kind::text as kind, a.attested, a.id = m.id as "sameId"
         from affixes a
         join morphemes m on m.language = a.language and m.form = a.form and m.kind::text = a.kind::text
        order by a.kind, a.form`,
    );

    expect(rows).toStrictEqual(
      [
        ["able", "suffix"],
        ["anglo", "prefix"],
        ["ism", "suffix"],
        ["ist", "suffix"],
        ["phone", "suffix"],
        ["un", "prefix"],
      ]
        .toSorted(([formA, kindA], [formB, kindB]) =>
          `${kindA}${formA}`.localeCompare(`${kindB}${formB}`),
        )
        .map(([form, kind]) => ({
          attested: true,
          form,
          kind,
          sameId: true,
        })),
    );
    await expect(countOf("affixes")).resolves.toBe(6);
  });

  it("leaves an existing affix's attestation and word count as they are", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "insert into affixes (form, kind, attested, word_count) values ('un', 'prefix', false, 5)",
    );
    await morphemize.morphemize({
      identity: "marked",
      stream: streamOf([
        withTemplates("unhappy", "noun", [affix("un-", "happy")]),
      ]),
    });

    const rows = await database.dataSource.query<
      { attested: boolean; sameId: boolean; wordCount: number }[]
    >(
      `select a.attested, a.word_count::int as "wordCount", a.id = m.id as "sameId"
         from affixes a join morphemes m on m.form = a.form and m.kind::text = a.kind::text`,
    );

    expect(rows).toStrictEqual([
      { attested: false, sameId: true, wordCount: 5 },
    ]);
  });

  it("refuses a prefix morpheme that does not share its affix's id", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "insert into morphemes (form, kind) values ('un', 'prefix')",
    );

    await expect(
      morphemize.morphemize({
        identity: "marked",
        stream: streamOf([
          withTemplates("unhappy", "noun", [affix("un-", "happy")]),
        ]),
      }),
    ).rejects.toThrow(/not its affix's id/u);
  });

  it("keeps a compound analyzed inside a word's own decomposition out of its readings", async () => {
    expect.hasAssertions();

    await morphemize.morphemize({
      identity: "lexicon",
      stream: streamOf(lexiconLines),
    });

    // The entry also analyses sesquipedalian into sesqui- and pedalian.
    await expect(
      readingsOf("sesquipedalianism", "noun"),
    ).resolves.toStrictEqual([
      {
        parts: [
          [0, "sesquipedalian", "root"],
          [1, "ism", "suffix"],
        ],
        status: "decomposed",
      },
    ]);
  });

  it("records words the source does not decompose as unmorphemized, with no parts", async () => {
    expect.hasAssertions();

    await morphemize.morphemize({
      identity: "lexicon",
      stream: streamOf(lexiconLines),
    });

    await expect(readingsOf("cat", "verb", 2)).resolves.toStrictEqual([
      { parts: [], status: "unmorphemized" },
    ]);
    await expect(readingsOf("swop", "noun", 2)).resolves.toStrictEqual([
      { parts: [], status: "unmorphemized" },
    ]);
    await expect(countOf("morphemizations")).resolves.toBe(LEXICON_ENTRIES - 1);
    await expect(
      database.dataSource.query(
        `select 1 from morphemizations m join morphemization_parts p on p.morphemization_id = m.id
          where m.status = 'unmorphemized'`,
      ),
    ).resolves.toStrictEqual([]);
  });

  it("leaves the graph unchanged when run again, even under a new name", async () => {
    expect.hasAssertions();

    await morphemize.morphemize({
      identity: "lexicon",
      stream: streamOf(lexiconLines),
    });

    const before = await Promise.all([
      countOf("morphemes"),
      countOf("morphemizations"),
      countOf("morphemization_parts"),
    ]);
    const again = await morphemize.morphemize({
      identity: "lexicon-again",
      stream: streamOf(lexiconLines),
    });
    const after = await Promise.all([
      countOf("morphemes"),
      countOf("morphemizations"),
      countOf("morphemization_parts"),
    ]);
    const resumed = await morphemize.morphemize({
      identity: "lexicon",
      stream: streamOf(lexiconLines),
    });

    expect(after).toStrictEqual(before);
    expect(again.partsWritten).toBe(FIXTURE_PARTS);
    expect(resumed).toMatchObject({
      linesRead: 0,
      resumedFrom: LEXICON_ENTRIES,
    });
  });

  it("replaces a changed decomposition and removes the parts a shorter one leaves", async () => {
    expect.hasAssertions();

    const long = withTemplates("undoable", "adj", [
      affix("un-", "do", "-able"),
    ]);
    const short = withTemplates("undoable", "adj", [affix("un-", "doable")]);

    await morphemize.morphemize({ identity: "long", stream: streamOf([long]) });

    await expect(readingsOf("undoable", "adj", 1)).resolves.toMatchObject([
      {
        parts: [
          [0, "un", "prefix"],
          [1, "do", "root"],
          [2, "able", "suffix"],
        ],
      },
    ]);

    await morphemize.morphemize({
      identity: "short",
      stream: streamOf([short]),
    });

    await expect(readingsOf("undoable", "adj", 1)).resolves.toStrictEqual([
      {
        parts: [
          [0, "un", "prefix"],
          [1, "doable", "root"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(countOf("morphemization_parts")).resolves.toBe(2);
  });

  it("drops the alternative readings a reread no longer states", async () => {
    expect.hasAssertions();

    const two = withTemplates("undoable", "adj", [
      affix("un-", "doable"),
      affix("undo", "-able"),
    ]);
    const one = withTemplates("undoable", "adj", [affix("un-", "doable")]);

    await morphemize.morphemize({ identity: "two", stream: streamOf([two]) });

    await expect(readingsOf("undoable", "adj", 1)).resolves.toHaveLength(2);

    await morphemize.morphemize({ identity: "one", stream: streamOf([one]) });

    await expect(readingsOf("undoable", "adj", 1)).resolves.toHaveLength(1);
    await expect(countOf("morphemization_parts")).resolves.toBe(2);
  });

  it("reclassifies a morpheme without leaving the old kind's row behind", async () => {
    expect.hasAssertions();

    const marked = withTemplates("undoable", "adj", [
      affix("un-", "do", "-able"),
    ]);
    const plain = withTemplates("undoable", "adj", [affix("un", "do", "able")]);

    await morphemize.morphemize({
      identity: "marked",
      stream: streamOf([marked]),
    });
    await morphemize.morphemize({
      identity: "plain",
      stream: streamOf([plain]),
    });

    await expect(readingsOf("undoable", "adj", 1)).resolves.toStrictEqual([
      {
        parts: [
          [0, "un", "root"],
          [1, "do", "root"],
          [2, "able", "root"],
        ],
        status: "decomposed",
      },
    ]);
    await expect(countOf("morphemes")).resolves.toBe(3);
    await expect(countOf("morphemization_parts")).resolves.toBe(3);
  });

  it("keeps a morpheme another word still uses when one word drops it", async () => {
    expect.hasAssertions();

    const undoable = withTemplates("undoable", "adj", [affix("un-", "doable")]);
    const unhappy = withTemplates("unhappy", "noun", [affix("un-", "happy")]);
    const bare = withTemplates("undoable", "adj", []);

    await morphemize.morphemize({
      identity: "both",
      stream: streamOf([undoable, unhappy]),
    });
    await morphemize.morphemize({ identity: "bare", stream: streamOf([bare]) });

    await expect(countOf("morphemes")).resolves.toBe(2);
    await expect(countOf("morphemization_parts")).resolves.toBe(2);
  });

  it("turns a decomposed word unmorphemized and strips its parts when the source drops the decomposition", async () => {
    expect.hasAssertions();

    const decomposed = withTemplates("undoable", "adj", [
      affix("un-", "doable"),
    ]);
    const bare = withTemplates("undoable", "adj", []);

    await morphemize.morphemize({
      identity: "decomposed",
      stream: streamOf([decomposed]),
    });
    await morphemize.morphemize({ identity: "bare", stream: streamOf([bare]) });

    await expect(readingsOf("undoable", "adj", 1)).resolves.toStrictEqual([
      { parts: [], status: "unmorphemized" },
    ]);
    await expect(countOf("morphemization_parts")).resolves.toBe(0);
  });

  it("morphemizes a local snapshot by its file name", async () => {
    expect.hasAssertions();

    const summary = await morphemize.morphemizeFile(
      path.join(FIXTURES, "morphemization-lexicon.jsonl"),
    );

    expect(summary).toMatchObject({
      decomposed: 5,
      entriesRead: 5,
      partsWritten: 10,
      unmorphemized: 0,
    });
  });

  it("skips entries no ingested word matches", async () => {
    expect.hasAssertions();

    const summary = await morphemize.morphemize({
      identity: "unknown",
      stream: streamOf([
        JSON.stringify({
          etymology_templates: [affix("un-", "known")],
          lang_code: "en",
          pos: "adj",
          word: "unknown",
        }),
        "not json",
        JSON.stringify({ lang_code: "fr", pos: "noun", word: "chat" }),
        "",
      ]),
    });

    expect(summary).toMatchObject({
      entriesRead: 1,
      malformed: 1,
      otherLanguage: 1,
      unmatched: 1,
    });
    await expect(countOf("morphemizations")).resolves.toBe(0);
  });

  it("resumes an interrupted run to the state a clean run leaves", async () => {
    expect.hasAssertions();

    await expect(
      morphemize.morphemize({
        batchSize: 8,
        identity: "lexicon",
        stream: streamOf(lexiconLines, 20),
      }),
    ).rejects.toThrow("The connection was lost.");
    await expect(
      database.repository(IngestionCheckpoint).findOneBy({
        source: "morphemization:lexicon",
      }),
    ).resolves.toMatchObject({ committedLines: 16 });

    const resumed = await morphemize.morphemize({
      batchSize: 8,
      identity: "lexicon",
      stream: streamOf(lexiconLines),
    });

    expect(resumed).toMatchObject({ resumedFrom: 16 });
    await expect(countOf("morphemizations")).resolves.toBe(LEXICON_ENTRIES - 1);
    await expect(countOf("morphemization_parts")).resolves.toBe(FIXTURE_PARTS);
  });
});
