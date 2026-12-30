/* cspell:words Dacia Fasti Heroides Narbonensis Sententiae Syrus Tarraconensis Traianus */

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { Author, Text } from "@codebase/lexico-db";

import {
  type SeededApplication,
  startSeededApplication,
} from "../../../../../../../testing/applications/seeded-application";
import {
  DATABASE_TIMEOUT_MILLISECONDS,
  ingestAnalytical,
} from "../../../../../../../testing/database";
import { seedLibraryCatalog } from "../../../../../../../testing/fixtures/library-catalog";

const LIBRARY_ATTRIBUTES = `{
  libraryAttributes {
    attributes { name note slug parents { order slug } }
  }
}`;

const answerSchema = z.object({
  libraryAttributes: z.object({
    attributes: z.array(
      z.object({
        name: z.string(),
        note: z.string(),
        parents: z.array(z.object({ order: z.number(), slug: z.string() })),
        slug: z.string(),
      }),
    ),
  }),
});

describe("libraryAttributes", { timeout: 60_000 }, () => {
  let application: SeededApplication;

  beforeAll(async () => {
    application = await startSeededApplication(seedLibraryCatalog);
    // An author with nothing to read, and one with only a heading.
    const authors = application.database.repository(Author);
    const texts = application.database.repository(Text);
    await authors.save(authors.create({ name: "Silent", slug: "silent" }));
    const author = await authors.save(
      authors.create({ name: "Planned", slug: "planned" }),
    );
    await texts.save(
      texts.create({
        author,
        slug: "planned/someday",
        title: "Someday",
        type: "book",
      }),
    );
    // An untitled work, whose slug would be its author's.
    await texts.save(
      texts.create({
        author: await authors.save(
          authors.create({ name: "Tertullian", slug: "tertullian" }),
        ),
        slug: "tertullian/",
        title: "",
        type: "text",
      }),
    );
    await ingestAnalytical(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  });

  /** Every row, as the API answers it. */
  async function readRows(): Promise<
    z.infer<typeof answerSchema>["libraryAttributes"]["attributes"]
  > {
    const { data } = await application.execute(LIBRARY_ATTRIBUTES);

    return answerSchema.parse(data).libraryAttributes.attributes;
  }

  /** Each value under an attribute as its slug, name and note, in order. */
  async function read(attribute: string): Promise<string[]> {
    const rows = await readRows();

    return rows
      .flatMap(({ name, note, parents, slug }) =>
        parents
          .filter((parent) => parent.slug === attribute)
          .map(({ order }) => ({ order, row: `${slug}|${name}|${note}` })),
      )
      .toSorted((left, right) => left.order - right.order)
      .map(({ row }) => row);
  }

  it("lists only the authors and works some text carries", async () => {
    expect.hasAssertions();

    await expect(read("author")).resolves.toStrictEqual([
      "caesar|Caesar|",
      "catullus|Catullus|",
      "ovid|Ovid|",
      "roman-inscriptions|Roman Inscriptions|",
      "tertullian|Tertullian|",
      "vergil|Vergil|",
    ]);
    await expect(read("work")).resolves.toStrictEqual([
      "vergil-aeneid|Aeneid|A work by Vergil",
      "catullus-carmina|Carmina|A work by Catullus",
      "caesar-de-bello-gallico|De Bello Gallico|A work by Caesar",
      "vergil-eclogues|Eclogues|A work by Vergil",
      "vergil-eclogues-csel|Eclogues|A work by Vergil",
      "ovid-fasti|Fasti|A work by Ovid",
      "ovid-heroides|Heroides|A work by Ovid",
      "caesar-publius-syrus|Publius Syrus Sententiae|A work by Caesar",
      "roman-inscriptions-tarraconensis|Tarraconensis|A work by Roman Inscriptions",
      expect.stringMatching(
        /^tertullian-[0-9a-f]{8}\|Tertullian\|A work by Tertullian$/u,
      ),
    ]);
  });

  it("keeps an author and a work of the same name in two rows", async () => {
    expect.hasAssertions();

    const rows = await readRows();
    const named = rows.filter(({ name }) => name === "Tertullian");
    const slugs = rows.map(({ slug }) => slug);

    expect(named.map(({ parents }) => parents)).toMatchObject([
      [{ slug: "author" }],
      [{ slug: "work" }],
    ]);
    expect(slugs).toHaveLength(new Set(slugs).size);
  });

  it("names no attribute, era or root by a slug a value could have", async () => {
    expect.hasAssertions();

    const rows = await readRows();
    const roots = new Set(
      rows.flatMap(({ parents, slug }) => (parents.length === 0 ? [slug] : [])),
    );
    const taken = rows
      .filter(
        ({ parents, slug }) =>
          roots.has(slug) ||
          parents.some(
            (parent) => roots.has(parent.slug) || parent.slug === "era",
          ),
      )
      .map(({ slug }) => slug);
    // A value that asks for a reserved slug is given another.
    const given = await application.database.dataSource.query<
      { original: string; slug: string }[]
    >(
      "SELECT original, slug FROM lexico_analytical.kebab_slugs('author', $1::text[], '{}')",
      [taken],
    );

    expect(given).toHaveLength(roots.size + 18 + 6);
    expect(
      given.filter(({ original, slug }) => original === slug),
    ).toStrictEqual([]);
  });

  it("lists each collection, province, type and material once", async () => {
    expect.hasAssertions();

    await expect(read("collection")).resolves.toStrictEqual([
      "csel|CSEL|",
      "edcs|EDCS|",
      "perseus|Perseus|",
      "the-latin-library|The Latin Library|",
    ]);
    await expect(read("province")).resolves.toStrictEqual([
      "gallia-narbonensis|Gallia Narbonensis|",
      "hispania-tarraconensis|Hispania Tarraconensis|",
    ]);
    await expect(read("inscription-type")).resolves.toStrictEqual([
      "altar|altar|",
      "milestone|milestone|",
      "tombstone|tombstone|",
    ]);
    await expect(read("material")).resolves.toStrictEqual([
      "limestone|limestone|",
      "marble|marble|",
    ]);
  });

  it("lists a value new to the data, with no restart", async () => {
    expect.hasAssertions();

    const authors = application.database.repository(Author);
    const texts = application.database.repository(Text);
    const author = await authors.save(
      authors.create({ name: "Traianus", slug: "traianus" }),
    );
    await texts.save(
      texts.create({
        author,
        province: "Dacia",
        slug: "traianus/dacia",
        title: "Dacia",
        type: "text",
      }),
    );
    await ingestAnalytical(application.database);

    await expect(read("author")).resolves.toContain("traianus|Traianus|");
    await expect(read("province")).resolves.toContain("dacia|Dacia|");
    await expect(read("work")).resolves.toContain(
      "traianus-dacia|Dacia|A work by Traianus",
    );
  });
});
