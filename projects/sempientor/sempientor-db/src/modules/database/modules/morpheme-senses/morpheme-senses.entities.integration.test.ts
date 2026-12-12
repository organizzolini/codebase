import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { Migration1797066391777 } from "../../../../../migrations/1797066391777-migration";
import { Migration1797244800321 } from "../../../../../migrations/1797244800321-migration";
import { Migration1797331200456 } from "../../../../../migrations/1797331200456-migration";
import { Migration1797417600789 } from "../../../../../migrations/1797417600789-migration";
import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Affix, WordAffix } from "../affixes/affixes.entities";
import { Word } from "../lexicon/lexicon.entities";
import { MorphemeForm, WordMorpheme } from "../morphemes/morphemes.entities";

import { MorphemeSense, MorphemeSenseMember } from "./morpheme-senses.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { MigrationInterface } from "typeorm";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** One word that bears the affix under test. */
interface Occurrence {
  readonly word: Word;
  readonly wordAffix: WordAffix;
}

/**
 * Round-trips induced affix senses and the word affixes assigned to them
 * through a throwaway Postgres migrated by the real migrations, and asserts
 * the owner check, the natural keys and the cascades.
 */
describe("morpheme senses entities", () => {
  let database: DatabaseTestingModule;

  /** Saves a suffix affix, however nothing else yet bears it. */
  async function saveAffix(form: string): Promise<Affix> {
    const affixes = database.repository(Affix);

    return affixes.save(affixes.create({ form, kind: "suffix" }));
  }

  /** Saves an induced sense of an affix at a position. */
  async function saveSense(
    affix: Affix,
    position: number,
    definition: string,
  ): Promise<MorphemeSense> {
    const senses = database.repository(MorphemeSense);

    return senses.save(
      senses.create({ affixId: affix.id, definition, position }),
    );
  }

  /** Saves a word that bears the affix; returns its link to the affix. */
  async function saveOccurrence(
    lemma: string,
    affix: Affix,
  ): Promise<Occurrence> {
    const words = database.repository(Word);
    const word = await words.save(
      words.create({ lemma, partOfSpeech: "noun" }),
    );
    const links = database.repository(WordAffix);
    const wordAffix = await links.save(
      links.create({ affixId: affix.id, stem: "bak", wordId: word.id }),
    );

    return { word, wordAffix };
  }

  /** Assigns a word affix to a sense under an affix. */
  async function assign(
    wordAffix: WordAffix,
    sense: MorphemeSense,
    affixId: string,
  ): Promise<MorphemeSenseMember> {
    const members = database.repository(MorphemeSenseMember);

    return members.save(
      members.create({ affixId, senseId: sense.id, wordAffixId: wordAffix.id }),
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
      "truncate table morpheme_sense_members, morpheme_senses, word_affixes, affixes, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips an induced sense with its definition and provenance", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const senses = database.repository(MorphemeSense);

    const saved = await senses.save(
      senses.create({
        affixId: er.id,
        definition: "one who performs the action of the root verb",
        inducedModel: "fixture-model",
        inducedVersion: "1",
        position: 0,
      }),
    );
    const found = await senses.findOneByOrFail({ id: saved.id });

    expect(found).toMatchObject({
      affixId: er.id,
      definition: "one who performs the action of the root verb",
      inducedModel: "fixture-model",
      inducedVersion: "1",
      position: 0,
    });
  });

  it("links a sense and a member to the morpheme tables and keeps selected parts of speech", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const { word, wordAffix } = await saveOccurrence("baker", er);
    const forms = database.repository(MorphemeForm);
    const form = await forms.save(forms.create({ form: "er", kind: "suffix" }));
    const splits = database.repository(WordMorpheme);
    const split = await splits.save(
      splits.create({
        morphemeId: form.id,
        position: 1,
        split: 0,
        wordId: word.id,
      }),
    );
    const sense = await database.repository(MorphemeSense).save(
      database.repository(MorphemeSense).create({
        affixId: er.id,
        morphemeId: form.id,
        position: 0,
        selectedPartsOfSpeech: ["verb"],
      }),
    );
    const member = await database.repository(MorphemeSenseMember).save(
      database.repository(MorphemeSenseMember).create({
        affixId: er.id,
        senseId: sense.id,
        wordAffixId: wordAffix.id,
        wordMorphemeId: split.id,
      }),
    );

    await expect(
      database.repository(MorphemeSense).findOneByOrFail({ id: sense.id }),
    ).resolves.toMatchObject({
      morphemeId: form.id,
      selectedPartsOfSpeech: ["verb"],
    });
    expect(member.wordMorphemeId).toBe(split.id);
  });

  it("stores a sense with no definition until one is induced", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const senses = database.repository(MorphemeSense);
    const saved = await senses.save(
      senses.create({ affixId: er.id, position: 0 }),
    );

    await expect(
      senses.findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      definition: null,
      inducedModel: null,
      inducedVersion: null,
    });
  });

  it("rejects a second sense of an affix at the same position", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const ing = await saveAffix("ing");

    await saveSense(er, 0, "one who does");
    await saveSense(ing, 0, "the act of");

    await expect(saveSense(er, 0, "more than")).rejects.toThrow(
      /morpheme_senses_affix_position/u,
    );
  });

  it("lets an upsert by affix and position update the sense in place", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const saved = await saveSense(er, 1, "provisional");

    await database
      .repository(MorphemeSense)
      .upsert({ affixId: er.id, definition: "more", position: 1 }, [
        "affixId",
        "position",
      ]);

    await expect(database.repository(MorphemeSense).count()).resolves.toBe(1);
    await expect(
      database.repository(MorphemeSense).findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({ definition: "more" });
  });

  it("assigns a word affix to the sense it realizes and reads it back", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const agent = await saveSense(er, 0, "one who does");
    const { wordAffix } = await saveOccurrence("baker", er);

    const saved = await assign(wordAffix, agent, er.id);
    const found = await database.repository(MorphemeSenseMember).findOneOrFail({
      relations: { sense: true, wordAffix: true },
      where: { id: saved.id },
    });

    expect(found.sense?.definition).toBe("one who does");
    expect(found.wordAffix?.id).toBe(wordAffix.id);
    expect(found.affixId).toBe(er.id);
  });

  it("assigns a word affix to exactly one sense", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const agent = await saveSense(er, 0, "one who does");
    const comparative = await saveSense(er, 1, "more");
    const { wordAffix } = await saveOccurrence("baker", er);

    await assign(wordAffix, agent, er.id);

    await expect(assign(wordAffix, comparative, er.id)).rejects.toThrow(
      /morpheme_sense_members_word_affix/u,
    );
  });

  it("lets an upsert by word affix move an occurrence to another sense", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const agent = await saveSense(er, 0, "one who does");
    const comparative = await saveSense(er, 1, "more");
    const { wordAffix } = await saveOccurrence("baker", er);

    await assign(wordAffix, agent, er.id);
    await database.repository(MorphemeSenseMember).upsert(
      {
        affixId: er.id,
        senseId: comparative.id,
        wordAffixId: wordAffix.id,
      },
      ["wordAffixId"],
    );

    await expect(
      database.repository(MorphemeSenseMember).count(),
    ).resolves.toBe(1);
    await expect(
      database.repository(MorphemeSenseMember).findOneByOrFail({
        wordAffixId: wordAffix.id,
      }),
    ).resolves.toMatchObject({ senseId: comparative.id });
  });

  it("refuses a sense of a different affix than the word affix", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const ing = await saveAffix("ing");
    const gerund = await saveSense(ing, 0, "the act of");
    const { wordAffix } = await saveOccurrence("baker", er);

    await expect(assign(wordAffix, gerund, er.id)).rejects.toThrow(
      /violates foreign key constraint/u,
    );
    await expect(assign(wordAffix, gerund, ing.id)).rejects.toThrow(
      /violates foreign key constraint/u,
    );
  });

  it("deletes members with their sense and keeps the word affix", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const agent = await saveSense(er, 0, "one who does");
    const { wordAffix } = await saveOccurrence("baker", er);

    await assign(wordAffix, agent, er.id);
    await database.repository(MorphemeSense).delete({ id: agent.id });

    await expect(
      database.repository(MorphemeSenseMember).count(),
    ).resolves.toBe(0);
    await expect(
      database.repository(WordAffix).countBy({ id: wordAffix.id }),
    ).resolves.toBe(1);
  });

  it("deletes members with their word and keeps the sense", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");
    const agent = await saveSense(er, 0, "one who does");
    const { word, wordAffix } = await saveOccurrence("baker", er);

    await assign(wordAffix, agent, er.id);
    await database.repository(Word).delete({ id: word.id });

    await expect(
      database.repository(MorphemeSenseMember).count(),
    ).resolves.toBe(0);
    await expect(
      database.repository(MorphemeSense).countBy({ id: agent.id }),
    ).resolves.toBe(1);
  });

  it("deletes an affix's senses with the affix", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");

    await saveSense(er, 0, "one who does");
    await database.repository(Affix).delete({ id: er.id });

    await expect(database.repository(MorphemeSense).count()).resolves.toBe(0);
  });

  it("indexes the first 1024 dimensions of each induced sense's embedding", async () => {
    expect.hasAssertions();

    const rows = await database.dataSource.query<{ indexdef: string }[]>(
      "select indexdef from pg_indexes where schemaname = 'sempientor' and indexname = 'morpheme_senses_embedding_slice'",
    );

    expect(rows[0]?.indexdef).toMatch(
      /USING hnsw .*l2_normalize.*subvector\(embedding, 1, 1024\).*halfvec\(1024\).*halfvec_cosine_ops/u,
    );
  });

  it("drops and restores the centroid columns around senses that stay", async () => {
    expect.hasAssertions();

    const er = await saveAffix("er");

    await saveSense(er, 0, "one who does");

    const migration = new Migration1797331200456();
    const runner = database.dataSource.createQueryRunner();

    await runner.connect();

    try {
      await migration.down(runner);

      await expect(database.repository(MorphemeSense).count()).resolves.toBe(1);

      await migration.up(runner);

      const rows = await database.dataSource.query<
        { embedding_model: null | string; empty: boolean }[]
      >(
        "select embedding is null as empty, embedding_model from morpheme_senses",
      );

      expect(rows).toStrictEqual([{ embedding_model: null, empty: true }]);
    } finally {
      await runner.release();
    }
  });

  describe("the migration that keys members to word affixes", () => {
    /** Runs one direction of the migration in a transaction of its own. */
    async function migrate(
      direction: "down" | "up",
      migration: MigrationInterface = new Migration1797066391777(),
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

    /** Seeds baker and worse as bearers of er, both morphemized, and one member each; worse has no part. */
    async function seedBefore(): Promise<void> {
      const run = async (sql: string): Promise<unknown> =>
        database.dataSource.query(sql);

      await run(
        `insert into morphemes (form, kind) values ('bake', 'root'), ('er', 'suffix')`,
      );
      await run(
        `insert into affixes (id, form, kind) select id, form, 'suffix' from morphemes where form = 'er'`,
      );
      await run(
        `insert into words (lemma, part_of_speech) values ('baker', 'noun'), ('worse', 'adj')`,
      );
      await run(
        `insert into word_affixes (word_id, affix_id, stem)
         select w.id, a.id, 'x' from words w, affixes a`,
      );
      await run(
        `insert into morphemizations (word_id, status) select id, 'decomposed' from words where lemma = 'baker'`,
      );
      await run(
        `insert into morphemization_parts (morphemization_id, morpheme_id, position)
         select z.id, m.id, 0 from morphemizations z, morphemes m where m.form = 'er'`,
      );
      await run(
        `insert into morpheme_senses (morpheme_id, position, definition)
         select id, 0, 'one who' from morphemes where form = 'er'`,
      );
      await run(
        `insert into morpheme_sense_members (morpheme_id, morphemization_part_id, sense_id)
         select s.morpheme_id, p.id, s.id from morpheme_senses s
           join morphemization_parts p on p.morpheme_id = s.morpheme_id`,
      );
    }

    // The other tests read the migrated shape, so step out and back in. The later
    // migrations moved the parts' morphemes and re-added a morpheme_id column, so
    // they step out of the way first.
    beforeAll(async () => {
      await migrate("down", new Migration1797417600789());
      await migrate("down", new Migration1797244800321());
      await migrate("down");
    });

    beforeEach(async () => {
      await database.dataSource.query(
        "truncate table morpheme_sense_members, morpheme_senses, word_affixes, affixes, morphemization_parts, morphemizations, morphemes, words cascade",
      );
      await seedBefore();
    });

    afterAll(async () => {
      await migrate("up");
      await migrate("up", new Migration1797244800321());
      await migrate("up", new Migration1797417600789());
    });

    it("keys a sense and its members to the affix, keeping the definition", async () => {
      expect.hasAssertions();

      await migrate("up");

      await expect(
        column(
          `select a.form || ':' || s.definition as value
             from morpheme_senses s join affixes a on a.id = s.affix_id`,
        ),
      ).resolves.toStrictEqual(["er:one who"]);
      await expect(
        column(
          `select w.lemma as value from morpheme_sense_members t
             join word_affixes l on l.id = t.word_affix_id
             join words w on w.id = l.word_id`,
        ),
      ).resolves.toStrictEqual(["baker"]);

      await migrate("down");
    });

    it("rolls back with members present and rolls forward again", async () => {
      expect.hasAssertions();

      await migrate("up");
      await migrate("down");

      await expect(
        column(
          `select count(*)::text as value from morpheme_sense_members t
             join morphemization_parts p on p.id = t.morphemization_part_id`,
        ),
      ).resolves.toStrictEqual(["1"]);

      await migrate("up");

      await expect(
        column("select count(*)::text as value from morpheme_sense_members"),
      ).resolves.toStrictEqual(["1"]);

      await migrate("down");
    });

    it("collapses members of one word that share an affix across two readings", async () => {
      expect.hasAssertions();

      const run = async (sql: string): Promise<unknown> =>
        database.dataSource.query(sql);

      await run(
        `insert into morphemizations (word_id, alternative, status)
         select id, 1, 'decomposed' from words where lemma = 'baker'`,
      );
      await run(
        `insert into morphemization_parts (morphemization_id, morpheme_id, position)
         select z.id, m.id, 0 from morphemizations z, morphemes m
         where z.alternative = 1 and m.form = 'er'`,
      );
      await run(
        `insert into morpheme_sense_members (morpheme_id, morphemization_part_id, sense_id)
         select s.morpheme_id, p.id, s.id from morpheme_senses s
           join morphemization_parts p on p.morpheme_id = s.morpheme_id
           join morphemizations z on z.id = p.morphemization_id
         where z.alternative = 1`,
      );

      await migrate("up");

      await expect(
        column("select count(*)::text as value from morpheme_sense_members"),
      ).resolves.toStrictEqual(["1"]);

      await migrate("down");
    });

    it("drops on the way down a member whose affix has no part", async () => {
      expect.hasAssertions();

      await migrate("up");
      await database.dataSource.query(
        `insert into morpheme_sense_members (affix_id, word_affix_id, sense_id)
         select l.affix_id, l.id, s.id from word_affixes l
           join words w on w.id = l.word_id and w.lemma = 'worse'
           join morpheme_senses s on s.affix_id = l.affix_id`,
      );
      await migrate("down");

      await expect(
        column("select count(*)::text as value from morpheme_sense_members"),
      ).resolves.toStrictEqual(["1"]);

      await migrate("up");
      await migrate("down");
    });
  });
});
