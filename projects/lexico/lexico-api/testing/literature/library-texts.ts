/* cspell:words Fasti fasti apologia apuleius Atzert Desiderius Encomium Liber Merkel Moriae moria Naso Officiis officiis Oratio oratio Ovidius Publius Roterodamus Teubner Tullius Āpuleius */

import { Author, Text, type TextCollection } from "@codebase/lexico-db";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

// 🏷️ Types

/** What is told of one text. */
type TextSeed = Partial<
  Pick<
    Text,
    | "edition"
    | "editors"
    | "endYear"
    | "findSpot"
    | "inscriptionType"
    | "lineCount"
    | "material"
    | "printYear"
    | "province"
    | "recognisedWordCount"
    | "startYear"
    | "wordCount"
  >
> & {
  readonly collection?: TextCollection;
  /** The slug of the text above it. */
  readonly parent?: string;
  /** Its author's slug comes first. */
  readonly slug: string;
  readonly title: string;
  readonly type?: "book" | "text";
};

// 🔐 Constants

/** One has no last year, and one no facts. */
const AUTHORS: readonly (Partial<
  Pick<Author, "endYear" | "era" | "fullName" | "startYear">
> &
  Pick<Author, "name" | "slug">)[] = [
  { era: "Imperial", name: "Āpuleius", slug: "apuleius", startYear: 124 },
  {
    endYear: -43,
    era: "Classical",
    fullName: "Marcus Tullius Cicero",
    name: "cicero",
    slug: "cicero",
    startYear: -106,
  },
  { name: "Unknown hands", slug: "hands" },
  {
    endYear: 1536,
    era: "Neo-Latin",
    fullName: "Desiderius Erasmus Roterodamus",
    name: "Erasmus",
    slug: "erasmus",
    startYear: 1466,
  },
  {
    endYear: 17,
    era: "Imperial",
    fullName: "Publius Ovidius Naso",
    name: "Ovid",
    slug: "ovid",
    startYear: -43,
  },
];

/** Every text, a parent before its children. */
const TEXTS: readonly TextSeed[] = [
  { slug: "apuleius/apologia", title: "Apologia", wordCount: 700 },
  {
    collection: "Perseus",
    edition: "100% Teubner",
    editors: "C. Atzert",
    lineCount: 300,
    printYear: 1923,
    recognisedWordCount: 290,
    slug: "cicero/de-officiis",
    title: "De Officiis",
    wordCount: 300,
  },
  {
    collection: "CSEL",
    printYear: 1908,
    slug: "cicero/oratio",
    title: "Oratio de Dacia",
  },
  { collection: "EDCS", slug: "hands/regions", title: "Regions", type: "book" },
  {
    collection: "EDCS",
    endYear: 30,
    findSpot: "Via Appia",
    inscriptionType: "tombstone",
    lineCount: 3,
    material: "marble",
    parent: "hands/regions",
    province: "Roma",
    slug: "hands/regions/1",
    startYear: -20,
    title: "EDCS-1",
    wordCount: 10,
  },
  {
    collection: "EDCS",
    endYear: 60,
    inscriptionType: "altar",
    lineCount: 5,
    material: "bronze",
    parent: "hands/regions",
    province: "Roma",
    slug: "hands/regions/2",
    startYear: 40,
    title: "EDCS-2",
    wordCount: 20,
  },
  {
    collection: "EDCS",
    endYear: 200,
    inscriptionType: "tombstone",
    material: "marble",
    parent: "hands/regions",
    province: "Dacia",
    slug: "hands/regions/3",
    startYear: 100,
    title: "EDCS-3",
  },
  // Dated from a year on, and from no known province.
  {
    collection: "EDCS",
    material: "marble / limestone",
    parent: "hands/regions",
    slug: "hands/regions/4",
    startYear: 50,
    title: "EDCS-4",
  },
  {
    collection: "The Latin Library",
    slug: "erasmus/moria",
    title: "Moriae Encomium",
    wordCount: 900,
  },
  {
    collection: "The Latin Library",
    edition: "Teubner 1st_ed",
    editors: "R. Merkel",
    printYear: 1889,
    slug: "ovid/fasti",
    title: "Fasti",
    wordCount: 500,
  },
  { slug: "ovid/metamorphoses", title: "Metamorphoses", type: "book" },
  {
    lineCount: 20,
    parent: "ovid/metamorphoses",
    slug: "ovid/metamorphoses/10",
    title: "Liber 10",
    wordCount: 900,
  },
  {
    lineCount: 10,
    parent: "ovid/metamorphoses",
    slug: "ovid/metamorphoses/2",
    title: "Liber 2",
    wordCount: 100,
  },
];

// 🌎 Public Functions

/** Seeds a small library with a case for each filter and searched field. */
export async function seedLibraryTexts(
  database: DatabaseTestingModule,
): Promise<void> {
  const authors = database.repository(Author);
  const texts = database.repository(Text);
  const savedAuthors = new Map<string, Author>();
  const savedTexts = new Map<string, Text>();

  for (const author of AUTHORS) {
    savedAuthors.set(author.slug, await authors.save(authors.create(author)));
  }
  for (const { parent, type = "text", ...facts } of TEXTS) {
    const { slug } = facts;
    const author = savedAuthors.get(slug.split("/")[0] ?? "");
    const parentText = parent === undefined ? null : savedTexts.get(parent);
    if (!author || parentText === undefined) {
      throw new Error(`${slug} has no author or parent.`);
    }
    const text = texts.create({ ...facts, author, parentText, type });
    savedTexts.set(slug, await texts.save(text));
  }
}
