import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import { DiscoverAffixesModule } from "../../../morphemize/modules/discover-affixes/discover-affixes.module";
import { DiscoverAffixesService } from "../../../morphemize/modules/discover-affixes/discover-affixes.service";

import { ComposeCandidatesModule } from "./compose-candidates.module";
import { ComposeCandidatesService } from "./compose-candidates.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Lemmas and their parts of speech: the whole lexicon of these tests. */
const LEXICON: [string, string][] = [
  ["fool", "noun"],
  ["foolish", "adj"],
  ["kind", "adj"],
  ["kindness", "noun"],
  ["mill", "noun"],
  ["nap", "noun"],
  ["nappish", "adj"],
  ["fort", "noun"],
  ["forty", "numeral"],
  ["fortyish", "adj"],
  ["sing", "noun"],
  ["sing", "verb"],
  ["singer", "noun"],
  ["to", "adv"],
  ["toyish", "adj"],
];

/** The words that are roots of their own whole. */
const ROOTS = [
  "fool",
  "kind",
  "mill",
  "nap",
  "nappish",
  "fort",
  "forty",
  "sing",
];

/** Each affix, its kind, and its senses as definition and selected parts of speech. */
const AFFIXES: [string, string, [string, string[]][]][] = [
  [
    "ish",
    "suffix",
    [
      ["resembling", ["noun"]],
      ["approximately", ["numeral", "adj"]],
    ],
  ],
  ["ness", "suffix", [["state of being", ["adj"]]]],
  ["less", "suffix", [["without", ["noun"]]]],
  ["er", "suffix", [["one who", ["verb"]]]],
];

/** Splits Wiktionary lists: a word, then its morphemes in order. */
const SPLITS: [string, string[]][] = [
  ["fortyish", ["forty", "ish"]],
  ["nappish", ["nap", "ish"]],
];

/** One reading as a test reads it. */
interface ReadingRow {
  breaksSpelling: boolean;
  form: string;
  isWord: boolean;
  matches: boolean;
  parts: string;
  partsKey: string;
}

describe(ComposeCandidatesService, () => {
  let database: DatabaseTestingModule;
  let service: ComposeCandidatesService;

  /** The readings of `form`, ordered by their parts. */
  async function readingsOf(form: string): Promise<ReadingRow[]> {
    return database.dataSource.query<ReadingRow[]>(
      `select c.form, c.parts_key as "partsKey",
              c.breaks_spelling as "breaksSpelling",
              c.part_of_speech_matches as matches, c.word_id is not null as "isWord",
              (select string_agg(f.form || coalesce(':' || s.definition, ''), ' + ' order by p.position)
                 from coinage_reading_parts p
                 join morpheme_forms f on f.id = p.morpheme_id
                 left join morpheme_senses s on s.id = p.sense_id
                where p.coinage_id = c.id) as parts
         from coinage_readings c where c.form = $1 order by parts`,
      [form],
    );
  }

  /** Every reading and part row, ids and timestamps included. */
  async function everything(): Promise<unknown[]> {
    return Promise.all(
      ["coinage_readings", "coinage_reading_parts"].map(async (table) =>
        database.dataSource.query<unknown[]>(
          `select * from ${table} order by id`,
        ),
      ),
    );
  }

  /** Gives each affix morpheme without a sense one generic noun-selecting sense. */
  async function giveMissingSenses(): Promise<void> {
    await database.dataSource.query(
      `insert into morpheme_senses (affix_id, morpheme_id, position, definition, selected_parts_of_speech)
       select a.id, f.id, 0, 'generic', '{noun}'::text[]
         from morpheme_forms f
         join affixes a on a.language = f.language and a.form = f.form
          and a.kind::text = f.kind::text
        where f.kind in ('prefix', 'suffix')
          and not exists (select 1 from morpheme_senses s where s.morpheme_id = f.id)`,
    );
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [ComposeCandidatesModule, DiscoverAffixesModule],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ComposeCandidatesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    const query = database.dataSource.query.bind(database.dataSource);

    await query(
      "truncate table surveys, affixes, morpheme_forms, words cascade",
    );
    await query(
      `insert into words (language, lemma, part_of_speech)
       select 'en', l, p from unnest($1::text[], $2::text[]) as t(l, p)`,
      [LEXICON.map(([lemma]) => lemma), LEXICON.map(([, part]) => part)],
    );
    await query(
      `insert into morpheme_forms (form, kind, word_id)
       select w.lemma, 'root', min(w.id::text)::uuid from words w
        where w.lemma = any($1::text[]) group by w.lemma`,
      [ROOTS],
    );
    await query(
      `insert into affixes (language, form, kind)
       select 'en', t.form, t.kind::affix_kind from unnest($1::text[], $2::text[]) as t(form, kind)`,
      [AFFIXES.map(([form]) => form), AFFIXES.map(([, kind]) => kind)],
    );
    await query(
      `insert into morpheme_forms (form, kind, in_wiktionary, word_count)
       select t.form, t.kind::morpheme_kind, true, 5 from unnest($1::text[], $2::text[]) as t(form, kind)`,
      [AFFIXES.map(([form]) => form), AFFIXES.map(([, kind]) => kind)],
    );

    const senses = AFFIXES.flatMap(([form, , list]) =>
      list.map(([definition, parts], position) => ({
        definition,
        form,
        parts: `{${parts.join(",")}}`,
        position,
      })),
    );

    await query(
      `insert into morpheme_senses (affix_id, morpheme_id, position, definition, selected_parts_of_speech)
       select a.id, f.id, t.position, t.definition, t.parts::text[]
         from unnest($1::text[], $2::int[], $3::text[], $4::text[]) as t(form, position, definition, parts)
         join affixes a on a.form = t.form
         join morpheme_forms f on f.form = t.form and f.kind = 'suffix'`,
      [
        senses.map(({ form }) => form),
        senses.map(({ position }) => position),
        senses.map(({ definition }) => definition),
        senses.map(({ parts }) => parts),
      ],
    );

    for (const [lemma, forms] of SPLITS) {
      await query(
        `insert into word_morphemes (word_id, split, position, morpheme_id, in_wiktionary)
         select w.id, 0, t.position, f.id, true
           from words w,
                (select i - 1 as position, ($2::text[])[i] as form
                   from generate_subscripts($2::text[], 1) as i) t
           join morpheme_forms f on f.form = t.form
            and f.kind::text = case when t.position = 0 then 'root' else 'suffix' end
          where w.lemma = $1`,
        [lemma, forms],
      );
    }
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("never composes a form that repeats a morpheme of its base", async () => {
    expect.hasAssertions();

    await service.composeCandidates();

    await expect(readingsOf("nappishish")).resolves.toStrictEqual([]);
    await expect(readingsOf("napish")).resolves.toHaveLength(2);
  });

  it("composes fortyish as forty plus the approximating -ish, and never from fort", async () => {
    expect.hasAssertions();

    await database.module.get(DiscoverAffixesService).discoverAffixes();
    await giveMissingSenses();
    await service.composeCandidates();

    const readings = await readingsOf("fortyish");

    expect(readings.map(({ parts }) => parts)).toStrictEqual([
      "forty + ish:approximately",
      "forty + ish:resembling",
    ]);
    expect(
      readings.find(({ parts }) => parts === "forty + ish:approximately")
        ?.matches,
    ).toBe(true);
  });

  it("writes one reading per sense of an affix, with the base's whole word", async () => {
    expect.hasAssertions();

    await service.composeCandidates();

    const readings = await readingsOf("kindish");

    expect(
      readings.map(({ matches, parts }) => [parts, matches]),
    ).toStrictEqual([
      ["kind + ish:approximately", true],
      ["kind + ish:resembling", false],
    ]);
    expect(readings[0]?.partsKey).toMatch(
      /^[\da-f-]{36}:\|[\da-f-]{36}:[\da-f-]{36}$/u,
    );
  });

  it("sets word_id on a form that is already a word", async () => {
    expect.hasAssertions();

    await service.composeCandidates();

    await expect(readingsOf("kindness")).resolves.toStrictEqual([
      expect.objectContaining({ isWord: true, matches: true }),
    ]);
    await expect(readingsOf("kindish")).resolves.toStrictEqual([
      expect.objectContaining({ isWord: false }),
      expect.objectContaining({ isWord: false }),
    ]);
  });

  it("stores a form with a letter three times as breaking spelling", async () => {
    expect.hasAssertions();

    await service.composeCandidates();

    await expect(readingsOf("millless")).resolves.toStrictEqual([
      expect.objectContaining({ breaksSpelling: true }),
    ]);
    await expect(readingsOf("kindness")).resolves.toStrictEqual([
      expect.objectContaining({ breaksSpelling: false }),
    ]);
  });

  it("matches when any part of speech of the base is selected", async () => {
    expect.hasAssertions();

    await service.composeCandidates();

    await expect(readingsOf("singer")).resolves.toStrictEqual([
      expect.objectContaining({ isWord: true, matches: true }),
    ]);
    await expect(readingsOf("kinder")).resolves.toStrictEqual([
      expect.objectContaining({ matches: false }),
    ]);
  });

  it("changes nothing when the same survey is composed again", async () => {
    expect.hasAssertions();

    const first = await service.composeCandidates();
    const before = await everything();
    const second = await service.composeCandidates();

    expect(second.surveyId).toBe(first.surveyId);
    expect(second.readingsCreated).toBe(0);
    expect(first.readingsCreated).toBeGreaterThan(0);
    await expect(everything()).resolves.toStrictEqual(before);
  });
});
