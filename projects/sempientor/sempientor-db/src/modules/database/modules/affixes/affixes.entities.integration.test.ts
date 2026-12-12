import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { Migration1796931113421 } from "../../../../../migrations/1796931113421-migration";
import { Migration1797066391777 } from "../../../../../migrations/1797066391777-migration";
import { Migration1797158400123 } from "../../../../../migrations/1797158400123-migration";
import { Migration1797244800321 } from "../../../../../migrations/1797244800321-migration";
import { Migration1797417600789 } from "../../../../../migrations/1797417600789-migration";
import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Word } from "../lexicon/lexicon.entities";

import { Affix, affixKind, WordAffix } from "./affixes.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { MigrationInterface } from "typeorm";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** An id no row has. */
const MISSING_ID = "0192d3a0-0000-7000-8000-000000000000";

/**
 * Round-trips affixes and the words linked to them through a throwaway
 * Postgres migrated by the real migrations, and asserts the natural keys,
 * the defaults, the cascades and the link to the stem word.
 */
describe("affixes entities", () => {
  let database: DatabaseTestingModule;

  /** Saves an affix of a form and kind. */
  async function saveAffix(
    form: string,
    kind: Affix["kind"],
    values: Partial<Affix> = {},
  ): Promise<Affix> {
    const affixes = database.repository(Affix);

    return affixes.save(affixes.create({ form, kind, ...values }));
  }

  /** Saves a word with a lemma. */
  async function saveWord(lemma: string): Promise<Word> {
    const words = database.repository(Word);

    return words.save(words.create({ lemma, partOfSpeech: "noun" }));
  }

  /** Links a word to an affix with the stem that is left. */
  async function link(
    word: Word,
    affix: Affix,
    stem: string,
    stemWordId?: string,
  ): Promise<WordAffix> {
    const links = database.repository(WordAffix);

    return links.save(
      links.create({
        affixId: affix.id,
        stem,
        stemWordId: stemWordId ?? null,
        wordId: word.id,
      }),
    );
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      extensions: ["vector"],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table word_affixes, affixes, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips an affix with its defaults", async () => {
    expect.hasAssertions();

    const saved = await saveAffix("hood", affixKind.suffix);

    await expect(
      database.repository(Affix).findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      attested: false,
      form: "hood",
      kind: "suffix",
      language: "en",
      wordCount: 0,
    });
  });

  it("round-trips the word count and attestation of an affix", async () => {
    expect.hasAssertions();

    const saved = await saveAffix("un", affixKind.prefix, {
      attested: true,
      wordCount: 1234,
    });

    await expect(
      database.repository(Affix).findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({ attested: true, wordCount: 1234 });
  });

  it("rejects a second affix of the same language, form and kind", async () => {
    expect.hasAssertions();

    await saveAffix("er", affixKind.suffix);

    await expect(saveAffix("er", affixKind.suffix)).rejects.toThrow(
      /affixes_natural_key/u,
    );
  });

  it("allows the same form as a prefix and as a suffix, and in another language", async () => {
    expect.hasAssertions();

    await saveAffix("re", affixKind.prefix);
    await saveAffix("re", affixKind.suffix);
    await saveAffix("re", affixKind.prefix, { language: "fr" });

    await expect(database.repository(Affix).count()).resolves.toBe(3);
  });

  it("rejects a kind that is not a prefix or a suffix", async () => {
    expect.hasAssertions();

    await expect(
      database.dataSource.query(
        "insert into affixes (form, kind) values ('x', 'infix')",
      ),
    ).rejects.toThrow(/invalid input value for enum/u);
  });

  it("links a word to an affix with its stem and the word spelled as the stem", async () => {
    expect.hasAssertions();

    const ness = await saveAffix("ness", affixKind.suffix);
    const kind = await saveWord("kind");
    const kindness = await saveWord("kindness");
    const plain = await link(kindness, ness, "kind");
    const other = await saveWord("fairness");
    const stemmed = await link(other, ness, "fair", kind.id);
    const found = await database.repository(WordAffix).findOneOrFail({
      relations: { affix: true, stemWord: true, word: true },
      where: { id: stemmed.id },
    });

    expect(plain.stemWordId).toBeNull();
    expect(found).toMatchObject({
      affix: { form: "ness" },
      stem: "fair",
      stemWord: { lemma: "kind" },
      word: { lemma: "fairness" },
    });
  });

  it("rejects a second link of the same word and affix", async () => {
    expect.hasAssertions();

    const ness = await saveAffix("ness", affixKind.suffix);
    const kindness = await saveWord("kindness");

    await link(kindness, ness, "kind");

    await expect(link(kindness, ness, "kin")).rejects.toThrow(
      /word_affixes_word_affix/u,
    );
  });

  it("rejects a link to a word or an affix that does not exist", async () => {
    expect.hasAssertions();

    const ness = await saveAffix("ness", affixKind.suffix);
    const kindness = await saveWord("kindness");
    const links = database.repository(WordAffix);

    await expect(
      links.insert({ affixId: ness.id, stem: "kind", wordId: MISSING_ID }),
    ).rejects.toThrow(/foreign key/u);
    await expect(
      links.insert({ affixId: MISSING_ID, stem: "kind", wordId: kindness.id }),
    ).rejects.toThrow(/foreign key/u);
    await expect(
      links.insert({
        affixId: ness.id,
        stem: "kind",
        stemWordId: MISSING_ID,
        wordId: kindness.id,
      }),
    ).rejects.toThrow(/foreign key/u);
  });

  it("deletes the links of a word with the word and keeps the affix", async () => {
    expect.hasAssertions();

    const ness = await saveAffix("ness", affixKind.suffix);
    const kindness = await saveWord("kindness");

    await link(kindness, ness, "kind");
    await database.repository(Word).delete({ id: kindness.id });

    await expect(database.repository(WordAffix).count()).resolves.toBe(0);
    await expect(
      database.repository(Affix).countBy({ id: ness.id }),
    ).resolves.toBe(1);
  });

  it("deletes the links of an affix with the affix and keeps the word", async () => {
    expect.hasAssertions();

    const ness = await saveAffix("ness", affixKind.suffix);
    const kindness = await saveWord("kindness");

    await link(kindness, ness, "kind");
    await database.repository(Affix).delete({ id: ness.id });

    await expect(database.repository(WordAffix).count()).resolves.toBe(0);
    await expect(
      database.repository(Word).countBy({ id: kindness.id }),
    ).resolves.toBe(1);
  });

  it("clears the stem word of a link when that word is deleted and keeps the link", async () => {
    expect.hasAssertions();

    const ness = await saveAffix("ness", affixKind.suffix);
    const kind = await saveWord("kind");
    const kindness = await saveWord("kindness");
    const saved = await link(kindness, ness, "kind", kind.id);

    await database.repository(Word).delete({ id: kind.id });

    await expect(
      database.repository(WordAffix).findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({ stem: "kind", stemWordId: null });
  });

  describe("the migration that moves affixes out of the morphemes", () => {
    /** Runs one direction of a migration in a transaction of its own. */
    async function migrate(
      direction: "down" | "up",
      migration: MigrationInterface = new Migration1796931113421(),
    ): Promise<void> {
      const runner = database.dataSource.createQueryRunner();

      await runner.connect();
      await runner.startTransaction();

      try {
        await migration[direction](runner);
        await runner.commitTransaction();
      } catch (error) {
        await runner.rollbackTransaction();
        throw error;
      } finally {
        await runner.release();
      }
    }

    /** Selects one column of rows, ordered, as a list. */
    async function column(sql: string): Promise<string[]> {
      const rows = await database.dataSource.query<{ value: string }[]>(sql);

      return rows.map(({ value }) => value);
    }

    /** Seeds the shape before the migration: affix morphemes, their parts, senses and candidates. */
    async function seedBefore(): Promise<void> {
      /** Runs one statement. */
      const run = async (sql: string): Promise<unknown> =>
        database.dataSource.query(sql);

      await run(
        `insert into morphemes (form, kind) values
           ('bake', 'root'), ('happy', 'root'), ('er', 'suffix'), ('un', 'prefix'),
           ('dis', 'prefix'), ('en', 'circumfix'), ('ness', 'suffix')`,
      );
      await run(
        `insert into words (lemma, part_of_speech) values
           ('baker', 'noun'), ('worse', 'adj'), ('unhappy', 'adj'), ('unhappiness', 'noun')`,
      );
      await run(
        `insert into morphemizations (word_id, status)
         select id, 'decomposed' from words`,
      );
      await run(
        `insert into morphemization_parts (morphemization_id, morpheme_id, position)
         select z.id, m.id, v.position
           from (values ('baker', 'bake', 0), ('baker', 'er', 1), ('worse', 'er', 0),
                        ('unhappy', 'un', 0), ('unhappy', 'happy', 1),
                        ('unhappiness', 'un', 0), ('unhappiness', 'happy', 1), ('unhappiness', 'ness', 2)) as v(lemma, form, position)
           join words w on w.lemma = v.lemma
           join morphemizations z on z.word_id = w.id
           join morphemes m on m.form = v.form`,
      );
      await run(
        `insert into morpheme_senses (morpheme_id, position, definition)
         select id, 0, 'one who' from morphemes where form = 'er'`,
      );
      await run(
        `insert into morpheme_senses (morpheme_id, position, definition)
         select id, 0, 'a root sense' from morphemes where form = 'bake'`,
      );
      await run(
        `insert into morpheme_sense_members (morpheme_id, morphemization_part_id, sense_id)
         select s.morpheme_id, p.id, s.id
           from morpheme_senses s
           join morphemization_parts p on p.morpheme_id = s.morpheme_id`,
      );
      await run(
        `insert into surveys (kind, parameters) values ('morphological', '{}')`,
      );
      await run(
        `insert into candidates (survey_id, form)
         select s.id, v.form from surveys s, (values ('baker2'), ('disable')) as v(form)`,
      );
      await run(
        `insert into candidate_parts (candidate_id, morpheme_id, position)
         select c.id, m.id, 0
           from candidates c join morphemes m
             on (c.form = 'baker2' and m.form = 'er') or (c.form = 'disable' and m.form = 'dis')`,
      );
      await run(
        `insert into review_decisions (candidate_id, decision)
         select id, 'rejected' from candidates where form = 'disable'`,
      );
    }

    // The later migrations moved what this one reads, so step them back out of the way.
    beforeAll(async () => {
      await migrate("down", new Migration1797417600789());
      await migrate("down", new Migration1797244800321());
      await migrate("down", new Migration1797158400123());
      await migrate("down", new Migration1797066391777());
    });

    beforeEach(async () => {
      await database.dataSource.query(
        "truncate table candidates, surveys, morpheme_senses, morphemization_parts, morphemizations, morphemes, words cascade",
      );
      await migrate("down");
      await seedBefore();
      await migrate("up");
    });

    afterAll(async () => {
      await migrate("up", new Migration1797066391777());
      await migrate("up", new Migration1797158400123());
      await migrate("up", new Migration1797244800321());
      await migrate("up", new Migration1797417600789());
    });

    it("leaves every morpheme and its parts for the later migrations to move", async () => {
      expect.hasAssertions();

      await expect(
        column(
          "select form || ':' || kind as value from morphemes order by form",
        ),
      ).resolves.toStrictEqual([
        "bake:root",
        "dis:prefix",
        "en:circumfix",
        "er:suffix",
        "happy:root",
        "ness:suffix",
        "un:prefix",
      ]);
      await expect(
        column("select count(*)::text as value from morphemization_parts"),
      ).resolves.toStrictEqual(["8"]);
    });

    it("copies every prefix and suffix into the affixes with its word count, attested", async () => {
      expect.hasAssertions();

      await expect(
        column(
          "select form || ':' || kind || ':' || word_count || ':' || attested as value from affixes order by form",
        ),
      ).resolves.toStrictEqual([
        "dis:prefix:0:true",
        "er:suffix:2:true",
        "ness:suffix:1:true",
        "un:prefix:2:true",
      ]);
    });

    it("links each word to its affix with the stem left without it", async () => {
      expect.hasAssertions();

      await expect(
        column(
          `select w.lemma || '=' || a.form || '+' || l.stem as value
             from word_affixes l join words w on w.id = l.word_id
             join affixes a on a.id = l.affix_id
            where w.lemma <> 'unhappiness' order by w.lemma`,
        ),
      ).resolves.toStrictEqual([
        "baker=er+bak",
        "unhappy=un+happy",
        "worse=er+worse",
      ]);
      await expect(
        column(
          `select a.form as value from word_affixes l
             join words w on w.id = l.word_id
             join affixes a on a.id = l.affix_id
            where w.lemma = 'unhappiness' order by a.form`,
        ),
      ).resolves.toStrictEqual(["ness", "un"]);
    });

    it("keeps the induced senses, now keyed to the affix, and their members", async () => {
      expect.hasAssertions();

      await expect(
        column(
          `select a.form || ':' || s.definition as value
             from morpheme_senses s join affixes a on a.id = s.morpheme_id`,
        ),
      ).resolves.toStrictEqual(["er:one who"]);
      await expect(
        column("select count(*)::text as value from morpheme_sense_members"),
      ).resolves.toStrictEqual(["2"]);
    });

    it("keeps no sense of a morpheme that is not an affix", async () => {
      expect.hasAssertions();

      await expect(
        column(
          "select definition as value from morpheme_senses order by definition",
        ),
      ).resolves.toStrictEqual(["one who"]);
    });

    it("rolls back with data added after it, and rolls forward again", async () => {
      expect.hasAssertions();

      await database.dataSource.query(
        `insert into affixes (form, kind) values ('ish', 'suffix')`,
      );
      await database.dataSource.query(
        `insert into morpheme_senses (morpheme_id, position, definition)
         select id, 0, 'state of' from affixes where form = 'ish'`,
      );
      await database.dataSource.query(
        `insert into word_affixes (word_id, affix_id, stem)
         select w.id, a.id, 'kind' from words w, affixes a where w.lemma = 'unhappy' and a.form = 'ish'`,
      );

      await migrate("down");

      await expect(
        column("select to_regclass('affixes')::text as value"),
      ).resolves.toStrictEqual([null]);
      await expect(
        column(
          `select m.form || ':' || s.definition as value
             from morpheme_senses s join morphemes m on m.id = s.morpheme_id
            order by m.form`,
        ),
      ).resolves.toStrictEqual(["er:one who", "ish:state of"]);

      await migrate("up");

      await expect(
        column(
          "select form || ':' || kind as value from affixes order by form",
        ),
      ).resolves.toStrictEqual([
        "dis:prefix",
        "er:suffix",
        "ish:suffix",
        "ness:suffix",
        "un:prefix",
      ]);
      await expect(
        column(
          "select definition as value from morpheme_senses order by definition",
        ),
      ).resolves.toStrictEqual(["one who", "state of"]);
    });

    it("keeps every candidate, undecided or reviewed, for the later migrations to move", async () => {
      expect.hasAssertions();

      await expect(
        column("select form as value from candidates order by form"),
      ).resolves.toStrictEqual(["baker2", "disable"]);
    });

    it("keeps every reading whole through the whole chain, affix parts included", async () => {
      expect.hasAssertions();

      await migrate("up", new Migration1797066391777());
      await migrate("up", new Migration1797158400123());
      await migrate("up", new Migration1797244800321());

      try {
        await expect(
          column(
            `select w.lemma || '=' || string_agg(coalesce(a.form, r.form), '+' order by p.position) as value
               from morphemization_parts p
               join morphemizations z on z.id = p.morphemization_id
               join words w on w.id = z.word_id
               left join affixes a on a.id = p.affix_id
               left join morphemes r on r.id = p.root_id
              group by w.lemma order by w.lemma`,
          ),
        ).resolves.toStrictEqual([
          "baker=bake+er",
          "unhappiness=un+happy+ness",
          "unhappy=un+happy",
          "worse=er",
        ]);
        await expect(
          column(
            `select c.form || '=' || coalesce(a.form, r.form) as value
               from candidate_parts p
               join candidates c on c.id = p.candidate_id
               left join affixes a on a.id = p.affix_id
               left join morphemes r on r.id = p.root_id order by c.form`,
          ),
        ).resolves.toStrictEqual(["baker2=er", "disable=dis"]);
      } finally {
        await migrate("down", new Migration1797244800321());
        await migrate("down", new Migration1797158400123());
        await migrate("down", new Migration1797066391777());
      }
    });
  });
});
