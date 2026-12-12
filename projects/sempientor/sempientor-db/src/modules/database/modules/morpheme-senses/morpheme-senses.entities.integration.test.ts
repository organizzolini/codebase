import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";
import { Affix } from "../affixes/affixes.entities";
import { Word } from "../lexicon/lexicon.entities";
import {
  Morpheme,
  Morphemization,
  MorphemizationPart,
} from "../morphemization/morphemization.entities";

import { MorphemeSense, MorphemeSenseMember } from "./morpheme-senses.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** One word decomposed into a root and the morpheme under test. */
interface Occurrence {
  readonly part: MorphemizationPart;
  readonly word: Word;
}

/**
 * Round-trips induced morpheme senses and the occurrences assigned to them
 * through a throwaway Postgres migrated by the real migrations, and asserts
 * the owner check, the natural keys and the cascades.
 */
describe("morpheme senses entities", () => {
  let database: DatabaseTestingModule;

  /**
   * Saves a morpheme of a form and kind. A prefix or a suffix is also saved
   * as an affix of the same id, the one an induced sense is keyed to.
   */
  async function saveMorpheme(
    form: string,
    kind: Morpheme["kind"],
  ): Promise<Morpheme> {
    const morphemes = database.repository(Morpheme);
    const saved = await morphemes.save(morphemes.create({ form, kind }));

    if (kind === "prefix" || kind === "suffix") {
      const affixes = database.repository(Affix);

      await affixes.save(affixes.create({ form, id: saved.id, kind }));
    }

    return saved;
  }

  /** Saves an induced sense of an affix at a position. */
  async function saveSense(
    morpheme: Morpheme,
    position: number,
    definition: string,
  ): Promise<MorphemeSense> {
    const senses = database.repository(MorphemeSense);

    return senses.save(
      senses.create({ definition, morphemeId: morpheme.id, position }),
    );
  }

  /** Saves a word morphemized into a root then the morpheme; returns the morpheme's part. */
  async function saveOccurrence(
    lemma: string,
    root: Morpheme,
    morpheme: Morpheme,
  ): Promise<Occurrence> {
    const words = database.repository(Word);
    const word = await words.save(
      words.create({ lemma, partOfSpeech: "noun" }),
    );
    const morphemizations = database.repository(Morphemization);
    const saved = await morphemizations.save(
      morphemizations.create({
        parts: [root, morpheme].map(({ id }, position) =>
          database
            .repository(MorphemizationPart)
            .create({ morphemeId: id, position }),
        ),
        status: "decomposed",
        wordId: word.id,
      }),
    );
    const part = saved.parts.find(
      ({ morphemeId }) => morphemeId === morpheme.id,
    );

    if (part === undefined) {
      throw new Error(`no part saved for ${lemma}`);
    }

    return { part, word };
  }

  /** Assigns a part to a sense under a morpheme. */
  async function assign(
    part: MorphemizationPart,
    sense: MorphemeSense,
    morphemeId: string,
  ): Promise<MorphemeSenseMember> {
    const members = database.repository(MorphemeSenseMember);

    return members.save(
      members.create({
        morphemeId,
        morphemizationPartId: part.id,
        senseId: sense.id,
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
      "truncate table morpheme_sense_members, morpheme_senses, affixes, morphemization_parts, morphemizations, morphemes, words cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips an induced sense with its definition and provenance", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er", "suffix");
    const senses = database.repository(MorphemeSense);

    const saved = await senses.save(
      senses.create({
        definition: "one who performs the action of the root verb",
        inducedModel: "fixture-model",
        inducedVersion: "1",
        morphemeId: er.id,
        position: 0,
      }),
    );
    const found = await senses.findOneByOrFail({ id: saved.id });

    expect(found).toMatchObject({
      definition: "one who performs the action of the root verb",
      inducedModel: "fixture-model",
      inducedVersion: "1",
      morphemeId: er.id,
      position: 0,
    });
  });

  it("stores a sense with no definition until one is induced", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er", "suffix");
    const senses = database.repository(MorphemeSense);
    const saved = await senses.save(
      senses.create({ morphemeId: er.id, position: 0 }),
    );

    await expect(
      senses.findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      definition: null,
      inducedModel: null,
      inducedVersion: null,
    });
  });

  it("rejects a second sense of a morpheme at the same position", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er", "suffix");
    const ing = await saveMorpheme("ing", "suffix");

    await saveSense(er, 0, "one who does");
    await saveSense(ing, 0, "the act of");

    await expect(saveSense(er, 0, "more than")).rejects.toThrow(
      /morpheme_senses_morpheme_position/u,
    );
  });

  it("lets an upsert by morpheme and position update the sense in place", async () => {
    expect.hasAssertions();

    const er = await saveMorpheme("er", "suffix");
    const saved = await saveSense(er, 1, "provisional");

    await database
      .repository(MorphemeSense)
      .upsert({ definition: "more", morphemeId: er.id, position: 1 }, [
        "morphemeId",
        "position",
      ]);

    await expect(database.repository(MorphemeSense).count()).resolves.toBe(1);
    await expect(
      database.repository(MorphemeSense).findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({ definition: "more" });
  });

  it("assigns an occurrence to the sense it realizes and reads it back", async () => {
    expect.hasAssertions();

    const bake = await saveMorpheme("bake", "root");
    const er = await saveMorpheme("er", "suffix");
    const agent = await saveSense(er, 0, "one who does");
    const { part } = await saveOccurrence("baker", bake, er);

    const saved = await assign(part, agent, er.id);
    const found = await database.repository(MorphemeSenseMember).findOneOrFail({
      relations: { morphemizationPart: true, sense: true },
      where: { id: saved.id },
    });

    expect(found.sense?.definition).toBe("one who does");
    expect(found.morphemizationPart?.id).toBe(part.id);
    expect(found.morphemeId).toBe(er.id);
  });

  it("assigns an occurrence to exactly one sense", async () => {
    expect.hasAssertions();

    const bake = await saveMorpheme("bake", "root");
    const er = await saveMorpheme("er", "suffix");
    const agent = await saveSense(er, 0, "one who does");
    const comparative = await saveSense(er, 1, "more");
    const { part } = await saveOccurrence("baker", bake, er);

    await assign(part, agent, er.id);

    await expect(assign(part, comparative, er.id)).rejects.toThrow(
      /morpheme_sense_members_morphemization_part/u,
    );
  });

  it("lets an upsert by part move an occurrence to another sense", async () => {
    expect.hasAssertions();

    const bake = await saveMorpheme("bake", "root");
    const er = await saveMorpheme("er", "suffix");
    const agent = await saveSense(er, 0, "one who does");
    const comparative = await saveSense(er, 1, "more");
    const { part } = await saveOccurrence("baker", bake, er);

    await assign(part, agent, er.id);
    await database.repository(MorphemeSenseMember).upsert(
      {
        morphemeId: er.id,
        morphemizationPartId: part.id,
        senseId: comparative.id,
      },
      ["morphemizationPartId"],
    );

    await expect(
      database.repository(MorphemeSenseMember).count(),
    ).resolves.toBe(1);
    await expect(
      database.repository(MorphemeSenseMember).findOneByOrFail({
        morphemizationPartId: part.id,
      }),
    ).resolves.toMatchObject({ senseId: comparative.id });
  });

  it("refuses a sense of a different morpheme than the part", async () => {
    expect.hasAssertions();

    const bake = await saveMorpheme("bake", "root");
    const er = await saveMorpheme("er", "suffix");
    const ing = await saveMorpheme("ing", "suffix");
    const gerund = await saveSense(ing, 0, "the act of");
    const { part } = await saveOccurrence("baker", bake, er);

    await expect(assign(part, gerund, er.id)).rejects.toThrow(
      /violates foreign key constraint/u,
    );
    await expect(assign(part, gerund, ing.id)).rejects.toThrow(
      /violates foreign key constraint/u,
    );
  });

  it("deletes members with their sense and keeps the part", async () => {
    expect.hasAssertions();

    const bake = await saveMorpheme("bake", "root");
    const er = await saveMorpheme("er", "suffix");
    const agent = await saveSense(er, 0, "one who does");
    const { part } = await saveOccurrence("baker", bake, er);

    await assign(part, agent, er.id);
    await database.repository(MorphemeSense).delete({ id: agent.id });

    await expect(
      database.repository(MorphemeSenseMember).count(),
    ).resolves.toBe(0);
    await expect(
      database.repository(MorphemizationPart).countBy({ id: part.id }),
    ).resolves.toBe(1);
  });

  it("deletes members with their part and keeps the sense", async () => {
    expect.hasAssertions();

    const bake = await saveMorpheme("bake", "root");
    const er = await saveMorpheme("er", "suffix");
    const agent = await saveSense(er, 0, "one who does");
    const { part, word } = await saveOccurrence("baker", bake, er);

    await assign(part, agent, er.id);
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

    const er = await saveMorpheme("er", "suffix");

    await saveSense(er, 0, "one who does");
    await database.repository(Affix).delete({ id: er.id });

    await expect(database.repository(MorphemeSense).count()).resolves.toBe(0);
  });
});
