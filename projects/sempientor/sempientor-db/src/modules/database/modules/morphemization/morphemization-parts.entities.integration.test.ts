import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { Migration1797244800321 } from "../../../../../migrations/1797244800321-migration";
import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The `un` morpheme's id, shared by its affix. */
const UN = "0192d3a0-0000-7000-8000-000000000002";

/**
 * Steps the migration that moved the affixes of morphemization parts out of
 * the morphemes up and down over seeded data.
 */
describe("the migration that splits morphemization parts into roots and affixes", () => {
  let database: DatabaseTestingModule;

  /** Runs one statement. */
  async function run(sql: string): Promise<unknown> {
    return database.dataSource.query(sql);
  }

  /** Selects one column of rows, ordered, as a list. */
  async function column(sql: string): Promise<string[]> {
    const rows = await database.dataSource.query<{ value: string }[]>(sql);

    return rows.map(({ value }) => value);
  }

  /** Runs one direction of the migration in a transaction of its own. */
  async function migrate(direction: "down" | "up"): Promise<void> {
    const runner = database.dataSource.createQueryRunner();

    await runner.connect();
    await runner.startTransaction();

    try {
      await new Migration1797244800321()[direction](runner);
      await runner.commitTransaction();
    } catch (error) {
      await runner.rollbackTransaction();
      throw error;
    } finally {
      await runner.release();
    }
  }

  /** Seeds the old shape: morphemes of every kind, parts naming them, and an undeclared affix. */
  async function seedBefore(): Promise<void> {
    await run(
      `insert into morphemes (id, form, kind) values
         ('0192d3a0-0000-7000-8000-000000000001', 'happy', 'root'),
         ('${UN}', 'un', 'prefix'),
         ('0192d3a0-0000-7000-8000-000000000003', 'ness', 'suffix'),
         ('0192d3a0-0000-7000-8000-000000000004', 'dis', 'prefix'),
         ('0192d3a0-0000-7000-8000-000000000005', 'en', 'circumfix')`,
    );
    await run(
      `insert into affixes (id, form, kind, attested) values
         ('${UN}', 'un', 'prefix', false),
         ('0192d3a0-0000-7000-8000-000000000006', 'ly', 'suffix', false)`,
    );
    await run(
      `insert into words (lemma, part_of_speech) values
         ('unhappiness', 'noun'), ('enable', 'verb')`,
    );
    await run(
      `insert into morphemizations (word_id, status) select id, 'decomposed' from words`,
    );
    await run(
      `insert into morphemization_parts (morphemization_id, morpheme_id, position)
       select z.id, m.id, v.position
         from (values ('unhappiness', 'un', 0), ('unhappiness', 'happy', 1),
                      ('unhappiness', 'ness', 2), ('enable', 'en', 0)) as v(lemma, form, position)
         join words w on w.lemma = v.lemma
         join morphemizations z on z.word_id = w.id
         join morphemes m on m.form = v.form`,
    );
    await run(
      `insert into surveys (kind, parameters) values ('morphological', '{}')`,
    );
    await run(
      `insert into candidates (survey_id, form) select id, 'disable' from surveys`,
    );
    await run(
      `insert into candidate_parts (candidate_id, root_id, position)
       select c.id, m.id, 0 from candidates c, morphemes m where m.form = 'dis'`,
    );
  }

  /** The parts of a word as `form:root-or-affix`, in word order. */
  async function parts(lemma: string): Promise<string[]> {
    return column(
      `select coalesce(m.form, a.form) || ':' ||
              case when p.root_id is null then 'affix' else 'root' end as value
         from morphemization_parts p
         join morphemizations z on z.id = p.morphemization_id
         join words w on w.id = z.word_id
         left join morphemes m on m.id = p.root_id
         left join affixes a on a.id = p.affix_id
        where w.lemma = '${lemma}'
        order by p.position`,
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
    await run(
      "truncate table candidates, surveys, affixes, morphemization_parts, morphemizations, morphemes, words cascade",
    );
    await migrate("down");
    await seedBefore();
    await migrate("up");
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("moves a part of a prefix or suffix morpheme onto an affix and keeps a part of a root", async () => {
    expect.hasAssertions();

    await expect(parts("unhappiness")).resolves.toStrictEqual([
      "un:affix",
      "happy:root",
      "ness:affix",
    ]);
  });

  it("keeps a part of a morpheme that is no prefix or suffix on a root", async () => {
    expect.hasAssertions();

    await expect(parts("enable")).resolves.toStrictEqual(["en:root"]);
  });

  it("deletes the prefix and suffix morphemes and keeps the rest", async () => {
    expect.hasAssertions();

    await expect(
      column(
        "select form || ':' || kind as value from morphemes order by form",
      ),
    ).resolves.toStrictEqual(["en:circumfix", "happy:root"]);
  });

  it("attests every declared affix, recreating one that had none, and no other", async () => {
    expect.hasAssertions();

    await expect(
      column(
        "select form || ':' || kind || ':' || attested as value from affixes order by form",
      ),
    ).resolves.toStrictEqual([
      "dis:prefix:true",
      "ly:suffix:false",
      "ness:suffix:true",
      "un:prefix:true",
    ]);
  });

  it("moves a candidate part naming a prefix morpheme onto its affix", async () => {
    expect.hasAssertions();

    await expect(
      column(
        `select a.form || ':' || (p.root_id is null)::text as value
           from candidate_parts p join affixes a on a.id = p.affix_id`,
      ),
    ).resolves.toStrictEqual(["dis:true"]);
  });

  it("rolls back with data added after it, each affix part on a morpheme again, and rolls forward again", async () => {
    expect.hasAssertions();

    await run(
      `insert into morphemization_parts (morphemization_id, affix_id, position)
       select z.id, a.id, 3 from morphemizations z
         join words w on w.id = z.word_id and w.lemma = 'unhappiness', affixes a
        where a.form = 'ly'`,
    );

    await migrate("down");

    await expect(
      column(
        `select m.form || ':' || m.kind || ':' || p.position as value
           from morphemization_parts p join morphemes m on m.id = p.morpheme_id
           join morphemizations z on z.id = p.morphemization_id
           join words w on w.id = z.word_id and w.lemma = 'unhappiness'
          order by p.position`,
      ),
    ).resolves.toStrictEqual([
      "un:prefix:0",
      "happy:root:1",
      "ness:suffix:2",
      "ly:suffix:3",
    ]);
    await expect(
      column("select id as value from morphemes where form = 'un'"),
    ).resolves.toStrictEqual([UN]);

    await migrate("up");

    await expect(parts("unhappiness")).resolves.toStrictEqual([
      "un:affix",
      "happy:root",
      "ness:affix",
      "ly:affix",
    ]);
  });
});
