import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { Migration1797158400123 } from "../../../../../migrations/1797158400123-migration";
import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/**
 * Checks that a candidate part names a root morpheme or an affix and never
 * both, then steps the migration that moved affix parts onto the affixes up
 * and down over seeded data.
 */
describe("candidate parts name a root or an affix", () => {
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
      await new Migration1797158400123()[direction](runner);
      await runner.commitTransaction();
    } catch (error) {
      await runner.rollbackTransaction();
      throw error;
    } finally {
      await runner.release();
    }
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
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  describe("the table", () => {
    /** Seeds a candidate, a root morpheme and an affix, as the ids of each. */
    async function seed(): Promise<{
      affix: string;
      candidate: string;
      root: string;
    }> {
      await run(
        `insert into surveys (kind, parameters) values ('morphological', '{}')`,
      );
      await run(
        `insert into candidates (survey_id, form) select id, 'kindness' from surveys`,
      );
      await run(`insert into morphemes (form, kind) values ('kind', 'root')`);
      await run(`insert into affixes (form, kind) values ('ness', 'suffix')`);

      const [candidate] = await column(`select id as value from candidates`);
      const [root] = await column(`select id as value from morphemes`);
      const [affix] = await column(`select id as value from affixes`);

      return {
        affix: affix ?? "",
        candidate: candidate ?? "",
        root: root ?? "",
      };
    }

    it("accepts a part of a root and a part of an affix with no morpheme", async () => {
      expect.hasAssertions();

      const { affix, candidate, root } = await seed();

      await run(
        `insert into candidate_parts (candidate_id, root_id, position) values ('${candidate}', '${root}', 0)`,
      );
      await run(
        `insert into candidate_parts (candidate_id, affix_id, position) values ('${candidate}', '${affix}', 1)`,
      );

      await expect(
        column(
          `select (root_id is not null)::text || '/' || (affix_id is not null)::text as value
             from candidate_parts order by position`,
        ),
      ).resolves.toStrictEqual(["true/false", "false/true"]);
    });

    it("rejects a part of both a root and an affix, and a part of neither", async () => {
      expect.hasAssertions();

      const { affix, candidate, root } = await seed();

      await expect(
        run(
          `insert into candidate_parts (candidate_id, root_id, affix_id, position) values ('${candidate}', '${root}', '${affix}', 0)`,
        ),
      ).rejects.toThrow(/candidate_parts_root_or_affix/u);
      await expect(
        run(
          `insert into candidate_parts (candidate_id, position) values ('${candidate}', 0)`,
        ),
      ).rejects.toThrow(/candidate_parts_root_or_affix/u);
    });

    it("refuses to delete an affix a part names", async () => {
      expect.hasAssertions();

      const { affix, candidate } = await seed();

      await run(
        `insert into candidate_parts (candidate_id, affix_id, position) values ('${candidate}', '${affix}', 0)`,
      );

      await expect(
        run(`delete from affixes where id = '${affix}'`),
      ).rejects.toThrow(/violates RESTRICT setting of foreign key/u);
    });
  });

  describe("the migration", () => {
    /** Seeds affix morphemes with affixes of the same id, and a reviewed candidate using them. */
    async function seedBefore(): Promise<void> {
      await run(
        `insert into morphemes (id, form, kind) values
           ('0192d3a0-0000-7000-8000-000000000001', 'kind', 'root'),
           ('0192d3a0-0000-7000-8000-000000000002', 'ness', 'suffix'),
           ('0192d3a0-0000-7000-8000-000000000003', 'un', 'prefix')`,
      );
      await run(
        `insert into affixes (id, form, kind, attested) values
           ('0192d3a0-0000-7000-8000-000000000002', 'ness', 'suffix', true),
           ('0192d3a0-0000-7000-8000-000000000003', 'un', 'prefix', true)`,
      );
      await run(
        `insert into words (lemma, part_of_speech) values ('unkind', 'adj')`,
      );
      await run(
        `insert into morphemizations (word_id, status) select id, 'decomposed' from words`,
      );
      await run(
        `insert into morphemization_parts (morphemization_id, morpheme_id, position)
         select z.id, '0192d3a0-0000-7000-8000-000000000003', 0 from morphemizations z`,
      );
      await run(
        `insert into surveys (kind, parameters) values ('morphological', '{}')`,
      );
      await run(
        `insert into candidates (survey_id, form) select id, 'kindness' from surveys`,
      );
      await run(
        `insert into candidate_parts (candidate_id, morpheme_id, position)
         select c.id, m.id, m.position
           from candidates c,
                (values ('0192d3a0-0000-7000-8000-000000000001'::uuid, 0),
                        ('0192d3a0-0000-7000-8000-000000000002'::uuid, 1)) as m(id, position)`,
      );
    }

    /** The candidate's parts as `morpheme-or-affix:form`, in word order. */
    async function parts(): Promise<string[]> {
      return column(
        `select coalesce(m.form, a.form) || ':' ||
                case when p.root_id is null then 'affix' else 'root' end as value
           from candidate_parts p
           left join morphemes m on m.id = p.root_id
           left join affixes a on a.id = p.affix_id
          order by p.position`,
      );
    }

    beforeEach(async () => {
      await migrate("down");
      await seedBefore();
      await migrate("up");
    });

    it("moves a part of an affix morpheme onto the affix and keeps a part of a root", async () => {
      expect.hasAssertions();

      await expect(parts()).resolves.toStrictEqual(["kind:root", "ness:affix"]);
    });

    it("keeps every morpheme, as a reviewed affix is declared by its morpheme", async () => {
      expect.hasAssertions();

      await expect(
        column(
          "select form || ':' || kind as value from morphemes order by form",
        ),
      ).resolves.toStrictEqual(["kind:root", "ness:suffix", "un:prefix"]);
    });

    it("rolls back to parts of morphemes, each affix part on the morpheme of its id", async () => {
      expect.hasAssertions();

      await migrate("down");

      await expect(
        column(
          `select m.form || ':' || m.kind || ':' || m.id as value
             from candidate_parts p join morphemes m on m.id = p.morpheme_id
            order by p.position`,
        ),
      ).resolves.toStrictEqual([
        "kind:root:0192d3a0-0000-7000-8000-000000000001",
        "ness:suffix:0192d3a0-0000-7000-8000-000000000002",
      ]);

      await migrate("up");

      await expect(parts()).resolves.toStrictEqual(["kind:root", "ness:affix"]);
    });
  });
});
