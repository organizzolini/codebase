// cspell:words proconfig prosrc œtæus oetaeus Āfrica llia
// cspell:words cxix cdxcix verus epistula tullio falcone gestae divi civili xivx aquitani xiphias
// cspell:words volumen primum quintum quintusque
import "reflect-metadata";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createDataSource } from "@codebase/persistence";
import {
  pauseCronJob,
  startPostgresContainer,
} from "@codebase/persistence/testing";

import {
  ANALYTICAL_INGEST_JOB,
  undoMigrations,
} from "../../../testing/undo-migrations";
import {
  DATABASE_ENTITIES,
  LEXICO_DATABASE_MIGRATIONS,
} from "../database/data-source.constants";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";

// 🔐 Private Constants

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

// 🧪 Tests

describe("library copies", { timeout: 60_000 }, () => {
  let container: StartedPostgresContainer;
  let owner: DataSource;
  let admin: DataSource;

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: "lexico",
    });
    owner = await createDataSource(
      {
        entities: [...DATABASE_ENTITIES],
        migrations: [...LEXICO_DATABASE_MIGRATIONS],
        project: "lexico",
      },
      container.environment,
    ).initialize();
    admin = await new DataSource({
      type: "postgres",
      ...container.admin,
    }).initialize();
    // DuckLake's background worker commits snapshots of its own, which can fail
    // an ingest it overlaps; the next run retries, but a test runs once.
    await admin.query("ALTER SYSTEM SET ducklake.maintenance_enabled = off");
    await admin.query("SELECT pg_reload_conf()");
    await pauseCronJob(container.admin, ANALYTICAL_INGEST_JOB);
    await owner.query(
      `INSERT INTO lexico.authors (slug, name, full_name, era, start_year, end_year) VALUES
         ('livy', 'Livy', 'Titus Livius', 'Classical', -59, 17),
         ('edcs', 'Inscriptions', NULL, NULL, NULL, NULL)`,
    );
    await addText("livy", "livy/summaries", {
      collection: "The Latin Library",
      edition: "Second",
      editors: "Miller",
      line_count: 3,
      print_year: 1910,
      recognised_word_count: 18,
      title: "Summaries",
      word_count: 20,
    });
    await addText("livy", "livy/history", {
      title: "History",
      type: "book",
    });
    for (const number of [10, 2]) {
      await addText("livy", `livy/history/book-${number}`, {
        parent: "livy/history",
        title: `Book ${number}`,
        word_count: 5,
      });
    }
    await addText("livy", "livy/fragments", { title: "Fragments" });
    await addText("livy", "livy/fragments/i", {
      parent: "livy/fragments",
      title: "I",
    });
    await addText("livy", "livy/fragments/i/a", {
      parent: "livy/fragments/i",
      title: "A",
    });
    await runJob();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await owner.destroy();
    await admin.destroy();
    await container.stop();
  });

  /** Adds a text of an author, under `parent` when it names one. */
  async function addText(
    author: null | string,
    slug: string,
    {
      parent = null,
      ...values
    }: Record<string, null | number | string> & { title: string },
  ): Promise<void> {
    const columns = Object.keys(values);
    await owner.query(
      `INSERT INTO lexico.texts (author_id, parent_text_id, slug, ${columns.join(", ")})
       VALUES ((SELECT id FROM lexico.authors WHERE slug = $1), (SELECT id FROM lexico.texts WHERE slug = $2), $3, ${columns.map((_column, index) => `$${index + 4}`).join(", ")})`,
      [author, parent, slug, ...Object.values(values)],
    );
  }

  /** One column of a copy's rows matching `condition`, in the order given. */
  async function read(
    table: "authors" | "texts" | "works",
    column: string,
    condition = "true",
    order = "slug",
  ): Promise<unknown[]> {
    const rows = await owner.query<Record<string, unknown>[]>(
      `SELECT ${column} AS value FROM lexico_analytical.${table} WHERE ${condition} ORDER BY ${order}`,
    );
    return rows.map((row) => row["value"]);
  }

  async function jobCommand(): Promise<string> {
    const [job] = await admin.query<{ command: string }[]>(
      "SELECT command FROM cron.job WHERE jobname = $1",
      [ANALYTICAL_INGEST_JOB],
    );
    return job?.command ?? "missing job";
  }

  /** Runs what pg_cron would run, without waiting for its minute. */
  async function runJob(): Promise<void> {
    await owner.query(await jobCommand());
  }

  it("copies a lone text, which is its own work, with every attribute", async () => {
    await expect(
      owner.query<unknown[]>(
        "SELECT * FROM lexico_analytical.texts WHERE slug = 'livy/summaries'",
      ),
    ).resolves.toStrictEqual([
      {
        author_slug: "livy",
        collection: "The Latin Library",
        collection_slug: "the-latin-library",
        edition: "Second",
        editors: "Miller",
        end_year: null,
        era: "Classical",
        find_spot: null,
        id: expect.any(String) as string,
        inscription_type: null,
        inscription_type_slug: null,
        line_count: "3",
        material: null,
        material_slug: null,
        print_year: "1910",
        province: null,
        province_slug: null,
        recognised_word_count: "18",
        slug: "livy/summaries",
        start_year: null,
        title: "Summaries",
        title_sort_key: "summaries",
        word_count: "20",
        work_slug: "livy-summaries",
      },
    ]);
  });

  it("copies an author, and a work with its author's properties", async () => {
    await expect(
      owner.query<unknown[]>(
        "SELECT * FROM lexico_analytical.authors WHERE slug = 'livy'",
      ),
    ).resolves.toStrictEqual([
      {
        end_year: "17",
        era: "Classical",
        full_name: "Titus Livius",
        name: "Livy",
        slug: "livy",
        start_year: "-59",
      },
    ]);
    await expect(
      owner.query<unknown[]>(
        "SELECT * FROM lexico_analytical.works WHERE slug = 'livy-history'",
      ),
    ).resolves.toStrictEqual([
      {
        author_end_year: "17",
        author_full_name: "Titus Livius",
        author_name: "Livy",
        author_slug: "livy",
        author_start_year: "-59",
        era: "Classical",
        slug: "livy-history",
        title: "History",
        title_sort_key: "history",
      },
    ]);
  });

  it("leaves a book out of the texts, and orders its texts by number", async () => {
    await expect(
      read("texts", "title", "work_slug = 'livy-history'", "title_sort_key"),
    ).resolves.toStrictEqual(["Book 2", "Book 10"]);
  });

  it("orders titles whatever their case, and by their numbers", async () => {
    const titles = [
      "liber 2",
      "Liber 007",
      "Liber 10, 9",
      "Liber 10, 10",
      "LIBER 123456789",
      "Zeno",
    ];
    const rows = await owner.query<{ title: string }[]>(
      `SELECT title FROM unnest($1::text[]) AS title
       ORDER BY lexico_analytical.title_sort_key(title) COLLATE "C"`,
      [titles.toReversed()],
    );

    expect(rows.map((row) => row.title)).toStrictEqual(titles);
  });

  it("reads a word that is a Roman numeral as its number", async () => {
    const titles = [
      "Act V 2",
      "Act V 10",
      "ACT IX",
      "Liber I",
      "Liber Ii",
      "Liber Iii",
      "Liber Iiii",
      "Liber V",
      "Liber Viiii",
      "Liber X",
      "Liber Xxxix",
      "Liber Xl",
      "Liber Lxxxx",
      "Liber Cxix",
      "Liber Cdxcix",
    ];
    const rows = await owner.query<{ title: string }[]>(
      `SELECT title FROM unnest($1::text[]) AS title
       ORDER BY lexico_analytical.title_sort_key(title) COLLATE "C"`,
      [titles.toReversed()],
    );

    expect(rows.map((row) => row.title)).toStrictEqual(titles);

    await expect(
      owner.query<unknown[]>(
        `SELECT lexico_analytical.title_sort_key('Liber Iv') = lexico_analytical.title_sort_key('LIBER IIII') AS same,
                lexico_analytical.title_sort_key('Capitula Xxxv, Lvi') AS several`,
      ),
    ).resolves.toStrictEqual([
      { same: true, several: "capitula 000000035, 000000056" },
    ]);
  });

  it("reads a Latin ordinal as its number after a word that counts books", async () => {
    const titles = [
      "Liber Primus",
      "Liber Secundus",
      "Liber Tertius",
      "Liber Quartus",
      "Liber Quintus",
      "Liber Sextus",
      "Liber Septimus",
      "Liber Octavus",
      "Liber Nonus",
      "Liber Decimus",
      "Liber Undecimus",
      "Liber Duodecimus",
    ];
    const rows = await owner.query<{ title: string }[]>(
      `SELECT title FROM unnest($1::text[]) AS title
       ORDER BY lexico_analytical.title_sort_key(title) COLLATE "C"`,
      [titles.toReversed()],
    );

    expect(rows.map((row) => row.title)).toStrictEqual(titles);

    const others = [
      "Pars Quinta",
      "Commentarius Tertius",
      "Volumen Primum",
      "Primus",
      "Ad Quintum",
      "Liber Quintusque",
      "Liber De Primus",
      "Prior",
      "Libri Tres",
    ];

    await expect(
      owner.query<unknown[]>(
        "SELECT lexico_analytical.title_sort_key(title) AS key FROM unnest($1::text[]) AS title",
        [others],
      ),
    ).resolves.toStrictEqual([
      { key: "pars 000000005" },
      { key: "commentarius 000000003" },
      { key: "volumen primum" },
      { key: "primus" },
      { key: "ad quintum" },
      { key: "liber quintusque" },
      { key: "liber de primus" },
      { key: "prior" },
      { key: "libri tres" },
    ]);
  });

  it.each([
    ["the first of two before the second", ["Liber Prior", "Liber Posterior"]],
    ["parts as books", ["Pars Prior Origo", "Pars Posterior Liber"]],
    [
      "several books in one text among the single ones",
      ["Liber X", "Libri Xi Xiii", "Libri 14 15", "Liber Xvi", "Liber Xx"],
    ],
  ])("orders %s", async (_name, titles) => {
    const rows = await owner.query<{ title: string }[]>(
      `SELECT title FROM unnest($1::text[]) AS title
       ORDER BY lexico_analytical.title_sort_key(title) COLLATE "C"`,
      [titles.toReversed()],
    );

    expect(rows.map((row) => row.title)).toStrictEqual(titles);
  });

  it("leaves words that only look like a Roman numeral as they are", async () => {
    const titles = [
      "l verus",
      "epistula m tullio",
      "c d r",
      "falcone di benevento",
      "dic christi",
      "gestae divi",
      "de bello civili",
      "mi vix iix ivi xivx",
      "aquitani(c)a",
      "xiphias vī",
    ];

    await expect(
      owner.query<unknown[]>(
        "SELECT title FROM unnest($1::text[]) AS title WHERE lexico_analytical.title_sort_key(title) <> title",
        [titles],
      ),
    ).resolves.toStrictEqual([]);
  });

  it("copies a text that also holds texts, and gives each its topmost work", async () => {
    await expect(
      read("texts", "slug", "work_slug = 'livy-fragments'"),
    ).resolves.toStrictEqual([
      "livy/fragments",
      "livy/fragments/i",
      "livy/fragments/i/a",
    ]);
  });

  it("keeps apart values that would share a slug, and those that leave none", async () => {
    const values = [
      "Lapis, marmor",
      "lapis / marmor",
      "aes",
      "Other",
      "…",
      "石",
    ];
    for (const [index, value] of values.entries()) {
      await addText("edcs", `edcs/roma/${index}`, {
        inscription_type: value,
        material: value,
        province: value,
        title: `EDCS-${index}`,
      });
    }

    await runJob();

    // Provinces come first, so only theirs keeps the slug all three share.
    for (const [attribute, aes] of [
      ["province", /^aes$/],
      ["inscription_type", /^aes-[0-9a-f]{8}$/],
      ["material", /^aes-[0-9a-f]{8}$/],
    ] as const) {
      const slugs = await read(
        "texts",
        `${attribute}_slug`,
        "author_slug = 'edcs'",
      );

      expect(slugs).toStrictEqual([
        expect.stringMatching(/^lapis-marmor-[0-9a-f]{8}$/),
        expect.stringMatching(/^lapis-marmor-[0-9a-f]{8}$/),
        expect.stringMatching(aes),
        expect.stringMatching(/^other-[0-9a-f]{8}$/),
        expect.stringMatching(/^[0-9a-f]{8}$/),
        expect.stringMatching(/^[0-9a-f]{8}$/),
      ]);
      expect(new Set(slugs).size).toBe(values.length);
    }
  });

  it("writes accented letters and ligatures as plain ones", async () => {
    await expect(
      owner.query<unknown[]>(
        "SELECT original, slug FROM lexico_analytical.kebab_slugs('material', $1::text[], '{}') ORDER BY slug",
        [["Āfrica", "Cæsar Œtæus", "Ga\u0304llia"]],
      ),
    ).resolves.toStrictEqual([
      { original: "Āfrica", slug: "africa" },
      { original: "Cæsar Œtæus", slug: "caesar-oetaeus" },
      { original: "Ga\u0304llia", slug: "gallia" },
    ]);
  });

  it("lets every copy be read while an ingest runs, as it was before", async () => {
    const copies = [
      "authors",
      "inflections",
      "lexeme_embeddings",
      "lexemes",
      "texts",
      "works",
    ];
    /** Fails, rather than waits, on a copy the ingest has locked. */
    const count = async (): Promise<number[]> =>
      owner.transaction(async (manager) => {
        await manager.query("SET LOCAL lock_timeout = '1s'");
        const counts: number[] = [];
        for (const copy of copies) {
          const [row] = await manager.query<{ total: number }[]>(
            `SELECT count(*)::int AS total FROM lexico_analytical.${copy}`,
          );
          counts.push(row?.total ?? -1);
        }
        return counts;
      });
    await runJob();
    const before = await count();
    await owner.query(
      "INSERT INTO lexico.lexemes (lemma, part_of_speech) VALUES ('rosa', 'noun')",
    );
    await addText("edcs", "edcs/late", { title: "Late" });

    // Every copy is written by now, and its locks held until the commit.
    const ingest = owner.createQueryRunner();
    await ingest.startTransaction("REPEATABLE READ");
    await ingest.query(
      "CALL lexico_analytical.ingest_analytical_data('lexico', $1::text[])",
      [copies],
    );
    const during = await count().finally(async () => {
      await ingest.commitTransaction();
      await ingest.release();
    });

    expect(during).toStrictEqual(before);
    await expect(count()).resolves.toStrictEqual(
      before.map((total, index) =>
        ["lexemes", "texts", "works"].includes(copies[index] ?? "")
          ? total + 1
          : total,
      ),
    );
  });

  it("gives a slug to the first kind that has it, and every later kind its own hash", async () => {
    await owner.query(
      "INSERT INTO lexico.authors (slug, name) VALUES ('tertullian', 'Tertullian'), ('meeting', 'Meeting')",
    );
    await addText("tertullian", "tertullian/", { title: "Apology" });
    await addText("meeting", "bronze", { title: "On bronze" });
    await addText("meeting", "perseus", { title: "Perseus" });
    // Each attribute's value is one that an earlier kind has.
    await addText("meeting", "meeting/first", {
      collection: "Perseus",
      inscription_type: "Tertullian",
      material: "Tertullian",
      province: "Tertullian",
      title: "First",
    });
    await addText("meeting", "meeting/second", {
      inscription_type: "Dacia",
      material: "Vow",
      province: "Dacia",
      title: "Second",
    });
    await addText("meeting", "meeting/third", {
      inscription_type: "Vow",
      material: "Bronze",
      province: "Perseus",
      title: "Third",
    });

    await runJob();

    await expect(
      read("authors", "slug", "name = 'Tertullian'"),
    ).resolves.toStrictEqual(["tertullian"]);
    const works = await read("works", "slug", "title = 'Apology'");
    const texts = await owner.query<Record<string, string>[]>(
      `SELECT work_slug, collection_slug, province_slug, inscription_type_slug, material_slug
       FROM lexico_analytical.texts WHERE author_slug = 'meeting' AND slug LIKE 'meeting/%' ORDER BY slug`,
    );
    const hashed = (slug: string): unknown =>
      expect.stringMatching(new RegExp(`^${slug}-[0-9a-f]{8}$`, "u"));

    expect(works).toStrictEqual([hashed("tertullian")]);
    expect(texts).toStrictEqual([
      {
        collection_slug: hashed("perseus"),
        inscription_type_slug: hashed("tertullian"),
        material_slug: hashed("tertullian"),
        province_slug: hashed("tertullian"),
        work_slug: "meeting-first",
      },
      {
        collection_slug: null,
        inscription_type_slug: hashed("dacia"),
        material_slug: hashed("vow"),
        province_slug: "dacia",
        work_slug: "meeting-second",
      },
      {
        collection_slug: null,
        inscription_type_slug: "vow",
        material_slug: hashed("bronze"),
        province_slug: hashed("perseus"),
        work_slug: "meeting-third",
      },
    ]);

    const slugs = [
      ...works,
      ...texts.flatMap((text) => Object.values(text)),
    ].filter((slug) => slug !== null);

    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("never gives a value a slug the attribute catalog uses", async () => {
    const reserved = [
      "Any",
      "Other",
      "Recognised word count",
      "Neo-Latin",
      "About stones",
    ];

    const rows = await owner.query<{ original: string; slug: string }[]>(
      "SELECT original, slug FROM lexico_analytical.kebab_slugs('author', $1::text[], '{}')",
      [[...reserved, "About"]],
    );

    expect(rows).toHaveLength(6);
    expect(
      rows
        .filter(({ slug }) => /-[0-9a-f]{8}$/u.test(slug))
        .map(({ original }) => original)
        .toSorted((first, second) => first.localeCompare(second)),
    ).toStrictEqual(
      reserved.toSorted((first, second) => first.localeCompare(second)),
    );
  });

  it("titles an untitled work or text by the last part of its slug", async () => {
    await owner.query(
      "INSERT INTO lexico.authors (slug, name) VALUES ('untitled', 'Untitled')",
    );
    await addText("untitled", "untitled/de-bello/", { title: "" });
    await addText("untitled", "untitled/de-bello/liber-2", {
      parent: "untitled/de-bello/",
      title: " \t",
    });
    await addText("untitled", "…", { title: "" });

    await runJob();

    await expect(
      read("works", "title", "author_slug = 'untitled'", "title"),
    ).resolves.toStrictEqual(["De Bello", "…"]);
    await expect(
      owner.query<unknown[]>(
        "SELECT title, title_sort_key FROM lexico_analytical.texts WHERE slug LIKE 'untitled/%' ORDER BY slug",
      ),
    ).resolves.toStrictEqual([
      { title: "De Bello", title_sort_key: "de bello" },
      { title: "Liber 2", title_sort_key: "liber 000000002" },
    ]);
  });

  it("gives a blank value no slug, as if it were missing", async () => {
    await addText("edcs", "edcs/blank", {
      material: "",
      title: "EDCS-blank",
    });

    await runJob();

    await expect(
      owner.query<unknown[]>(
        "SELECT material, material_slug FROM lexico_analytical.texts WHERE slug = 'edcs/blank'",
      ),
    ).resolves.toStrictEqual([{ material: null, material_slug: null }]);
  });

  it("keeps apart works and authors whose slugs meet once kebab-case, in every copy", async () => {
    await owner.query(
      "INSERT INTO lexico.authors (slug, name) VALUES ('st jerome', 'First'), ('st-jerome', 'Second')",
    );
    await addText("st jerome", "jerome/", { title: "First letters" });
    await addText("st-jerome", "jerome", { title: "Second letters" });

    await runJob();

    const authors = await owner.query<{ name: string; slug: string }[]>(
      "SELECT name, slug FROM lexico_analytical.authors WHERE name IN ('First', 'Second') ORDER BY name",
    );
    const works = await owner.query<Record<string, string>[]>(
      "SELECT title, slug, author_name, author_slug FROM lexico_analytical.works WHERE title LIKE '% letters' ORDER BY title",
    );
    const slugs = [...authors, ...works].map((row) => row.slug);

    expect(slugs).toStrictEqual([
      expect.stringMatching(/^st-jerome-[0-9a-f]{8}$/),
      expect.stringMatching(/^st-jerome-[0-9a-f]{8}$/),
      expect.stringMatching(/^jerome-[0-9a-f]{8}$/),
      expect.stringMatching(/^jerome-[0-9a-f]{8}$/),
    ]);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(works).toStrictEqual(
      authors.map(({ name, slug }, index) => ({
        author_name: name,
        author_slug: slug,
        slug: works[index]?.["slug"],
        title: `${name} letters`,
      })),
    );
    await expect(
      owner.query<unknown[]>(
        "SELECT title, author_slug, work_slug FROM lexico_analytical.texts WHERE title LIKE '% letters' ORDER BY title",
      ),
    ).resolves.toStrictEqual(
      works.map((work) => ({
        author_slug: work["author_slug"],
        title: work["title"],
        work_slug: work["slug"],
      })),
    );
  });

  it("leaves out what is deleted, what is under it, and a text with no author", async () => {
    await owner.query(
      "INSERT INTO lexico.authors (slug, name) VALUES ('kept', 'Kept'), ('lost', 'Lost')",
    );
    for (const author of ["kept", "lost"]) {
      await addText(author, `${author}/liber`, {
        title: "Liber",
        type: "book",
      });
      await addText(author, `${author}/liber/i`, {
        parent: `${author}/liber`,
        title: "I",
      });
      await addText(author, `${author}/alone`, { title: "Alone" });
      await addText(author, `${author}/other`, { title: "Other" });
    }
    await addText(null, "orphan", { title: "Orphan" });
    const copied = async (): Promise<unknown[][]> => [
      await read("authors", "slug", "slug IN ('kept', 'lost')"),
      await read("works", "slug", "author_slug IN ('kept', 'lost')"),
      await read(
        "texts",
        "slug",
        "author_slug IN ('kept', 'lost') OR slug = 'orphan'",
      ),
    ];
    await runJob();

    await expect(copied()).resolves.toStrictEqual([
      ["kept", "lost"],
      [
        "kept-alone",
        "kept-liber",
        "kept-other",
        "lost-alone",
        "lost-liber",
        "lost-other",
      ],
      [
        "kept/alone",
        "kept/liber/i",
        "kept/other",
        "lost/alone",
        "lost/liber/i",
        "lost/other",
      ],
    ]);

    await owner.query(
      "UPDATE lexico.authors SET deleted_at = now() WHERE slug = 'lost'",
    );
    await owner.query(
      "UPDATE lexico.texts SET deleted_at = now() WHERE slug IN ('kept/liber', 'kept/alone')",
    );
    await runJob();

    await expect(copied()).resolves.toStrictEqual([
      ["kept"],
      ["kept-other"],
      ["kept/other"],
    ]);
  });

  it("copies a change to an author alone", async () => {
    await owner.query(
      "INSERT INTO lexico.authors (slug, name, full_name) VALUES ('varro', 'Varro', 'Before')",
    );
    await addText("varro", "varro/letters", { title: "Epistles" });
    await runJob();
    await owner.query(
      "UPDATE lexico.authors SET full_name = 'After' WHERE slug = 'varro'",
    );

    await runJob();

    await expect(
      read("authors", "full_name", "slug = 'varro'"),
    ).resolves.toStrictEqual(["After"]);
    await expect(
      read("works", "author_full_name", "slug = 'varro-letters'"),
    ).resolves.toStrictEqual(["After"]);
  });

  it("keeps only the keys' and relations' indexes, and restores the dropped ones on revert", async () => {
    const indexes = async (): Promise<string[]> => {
      const rows = await owner.query<{ definition: string }[]>(
        "SELECT indexdef AS definition FROM pg_indexes WHERE schemaname = 'lexico' AND tablename IN ('authors', 'texts')",
      );

      return rows.map(({ definition }) => definition).toSorted();
    };
    const kept = await indexes();

    expect(
      kept.map((definition) => definition.split(" ON lexico.")[1]).toSorted(),
    ).toStrictEqual([
      "authors USING btree (id)",
      "authors USING btree (slug)",
      "texts USING btree (author_id)",
      "texts USING btree (id)",
      "texts USING btree (parent_text_id)",
      "texts USING btree (slug)",
    ]);

    await undoMigrations(container, owner, 2);

    const dropped = [
      ...[
        ["IDX_c9bb82bf46817f61196947a664", "authors", "era"],
        ["IDX_9c72846ba6465ecf5c64889b7d", "authors", "start_year"],
        ["IDX_0c3216bb9e5fc49eeac82eadba", "authors", "end_year"],
        ["IDX_6c64b3df09e6774438aeca7e0b", "authors", "name"],
        ["IDX_b113252bc909a617be507428f4", "texts", "collection"],
        ["IDX_fa96ab69770596a5b785418114", "texts", "end_year"],
        ["IDX_1d44ec83bfa5295cf65e838ed4", "texts", "inscription_type"],
        ["IDX_9f0177268a4ea307a6c10b49e7", "texts", "line_count"],
        ["IDX_c9e6b3e10ab5b5ffedb7c9952d", "texts", "material"],
        ["IDX_f0631396c58b440823c119cb98", "texts", "print_year"],
        ["IDX_9039f9c2ff6a85fd10615a152e", "texts", "province"],
        ["IDX_e7b3b7c7b6ff09bb28cb7df2a1", "texts", "recognised_word_count"],
        ["IDX_2a0c27529d76d715b395786a7a", "texts", "start_year"],
        ["IDX_4988c2efe1fb00bbb29bf6f8e7", "texts", "word_count"],
      ].map(
        ([name, table, column]) =>
          `CREATE INDEX "${name}" ON lexico.${table} USING btree (${column})`,
      ),
      ...[
        ["authors", "name"],
        ["authors", "full_name"],
        ["texts", "title"],
        ["texts", "edition"],
        ["texts", "editors"],
        ["texts", "province"],
        ["texts", "find_spot"],
        ["texts", "inscription_type"],
        ["texts", "material"],
      ].map(
        ([table, column]) =>
          `CREATE INDEX ${table}_${column}_trigram_index ON lexico.${table} USING gin (lower((${column})::text) gin_trgm_ops)`,
      ),
    ];

    await expect(indexes()).resolves.toStrictEqual(
      [...kept, ...dropped].toSorted(),
    );

    await owner.runMigrations({ transaction: "each" });

    await expect(indexes()).resolves.toStrictEqual(kept);
  });

  it("leaves the database as before on revert, job included, and installs again", async () => {
    const settings = async (): Promise<unknown[]> =>
      owner.query<unknown[]>(
        "SELECT proconfig AS set, position('TRUNCATE %s' IN prosrc) > 0 AS truncates FROM pg_proc WHERE proname = 'ingest_analytical_data' AND pronamespace = 'lexico_analytical'::regnamespace",
      );
    const installed = await jobCommand();

    await expect(settings()).resolves.toStrictEqual([
      { set: ["jit=off"], truncates: false },
    ]);

    await undoMigrations(container, owner, 3);

    await expect(jobCommand()).resolves.toBe(
      installed.replace("'authors', ", "").replace(", 'texts', 'works'", ""),
    );
    await expect(
      owner.query<unknown[]>(
        `SELECT
           (SELECT count(*)::int FROM pg_class WHERE relnamespace = 'lexico_analytical'::regnamespace
              AND relname ~ '^(authors|texts|works)') AS relations,
           (SELECT count(*)::int FROM pg_proc WHERE pronamespace = 'lexico_analytical'::regnamespace
              AND proname IN ('kebab_slugs', 'slug_title', 'title_sort_key')) AS functions,
           (SELECT count(*)::int FROM pg_trigger WHERE tgname = 'mark_analytical_change'
              AND tgrelid IN ('lexico.authors'::regclass, 'lexico.texts'::regclass)) AS triggers`,
      ),
    ).resolves.toStrictEqual([{ functions: 0, relations: 0, triggers: 0 }]);
    await expect(settings()).resolves.toStrictEqual([
      { set: null, truncates: true },
    ]);
    await runJob();

    await owner.runMigrations({ transaction: "each" });
    await pauseCronJob(container.admin, ANALYTICAL_INGEST_JOB);

    await expect(jobCommand()).resolves.toBe(installed);

    await runJob();

    await expect(
      read("works", "slug", "author_slug = 'livy'"),
    ).resolves.toStrictEqual([
      "livy-fragments",
      "livy-history",
      "livy-summaries",
    ]);
  });
});
