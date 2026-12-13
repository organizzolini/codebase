import { readFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import {
  SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  SempientorDatabaseModule,
} from "@codebase/sempientor-db";

import {
  removeLineFiles,
  writeStreamFile,
} from "../../../../../testing/line-files";
import { addSingWord } from "../../../../../testing/review-survey";
import { splitsFromWordAffixes } from "../../../../../testing/splits";
import { vectorLiteral } from "../../../embed-senses/embed-senses.utilities";
import { IngestionModule } from "../../../ingestion/ingestion.module";
import { IngestionService } from "../../../ingestion/ingestion.service";
import { DiscoverAffixesModule } from "../../../morphemize/modules/discover-affixes/discover-affixes.module";
import { DiscoverAffixesService } from "../../../morphemize/modules/discover-affixes/discover-affixes.service";
import { MorphemizeModule } from "../../../morphemize/morphemize.module";
import { MorphemizeService } from "../../../morphemize/morphemize.service";
import { ClusterAffixSensesModule } from "../../cluster-affix-senses.module";
import { ClusterAffixSensesService } from "../../cluster-affix-senses.service";

import { ComposeCandidatesModule } from "./compose-candidates.module";
import { ComposeCandidatesService } from "./compose-candidates.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The genuine entries of nine words that bear `un-` or `-er`. */
const WORDS_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/affix-sense-lexicon.jsonl",
);

/** The genuine entries of five bases: fair, kind, new, wrap and singe. */
const BASES_FIXTURE = path.join(
  import.meta.dirname,
  "../../../../../testing/fixtures/composition-lexicon.jsonl",
);

/** The forms one affix on a root gives, from the fixture. */
const SHALLOW = new Set([
  "fairer",
  "kinder",
  "newer",
  "singer",
  "unfair",
  "unkind",
  "unnew",
  "unsinge",
  "unwrap",
  "wraper",
]);

/** The two-affix forms the fixture gives at depth two. */
const STACKED_FORMS = [
  "fairerer",
  "kinderer",
  "newerer",
  "unfairer",
  "unkinder",
  "unnewer",
  "unsinger",
  "ununfair",
  "ununkind",
  "ununnew",
  "ununsinge",
  "ununwrap",
  "unwraper",
];

/** The spelling of a suffix no word list or etymology declares. */
const DISCOVERED = "etry";

/** The model the controlled vectors claim to come from. */
const MODEL = "test/controlled-directions";

/** The start of the fixed ids given to the synthetic affixes. */
const LOWER_ID = "00000000-0000-7000-8000-00000000000";

/** The width of the stored vectors. */
const WIDTH = 4096;

// Each direction owns two dimensions, so directions are exactly orthogonal.
/** The first dimension each direction owns. */
const AXES = {
  agentive: 4,
  comparative: 3,
  negative: 0,
  other: 2,
  reversive: 1,
} as const;

/** A direction of meaning the test places a sense in. */
type Direction = keyof typeof AXES;

/** The direction a fixture sense is placed in, by word and sense position. */
function directionOf(lemma: string, position: number): Direction {
  switch (lemma) {
    case "newer": {
      return "comparative";
    }
    case "singer": {
      return "agentive";
    }
    case "unclear":
    case "undo": {
      return "reversive";
    }
    case "unfold": {
      return position < 2 ? "reversive" : "other";
    }
    case "unkind": {
      return position < 2 ? "negative" : "reversive";
    }
    case "unwrap": {
      return position < 2 ? "reversive" : "negative";
    }
    default: {
      return "negative";
    }
  }
}

/** A vector pointing along a direction, varied a little by `variation`. */
function vectorOf(direction: Direction, variation: number): number[] {
  const vector = Array.from({ length: WIDTH }, () => 0);

  vector[AXES[direction]] = 1;
  vector[AXES[direction] + 10] = 0.05 * variation;

  return vector;
}

describe(ComposeCandidatesService, () => {
  let database: DatabaseTestingModule;
  let service: ComposeCandidatesService;
  let wordLines: string[];
  let baseLines: string[];

  /** The stream of `lines`. */
  function stream(lines: string[]): Readable {
    return Readable.from(lines.map((line) => `${line}\n`));
  }

  /** The parts of the candidate spelled `form`, in word order. */
  async function partsOf(form: string): Promise<
    {
      form: string;
      kind: string;
      senseAffixId: null | string;
      senseId: null | string;
    }[]
  > {
    return database.dataSource.query(
      `select coalesce(m.form, a.form) as form,
              coalesce(m.kind::text, a.kind::text) as kind,
              p.sense_id as "senseId", s.affix_id as "senseAffixId"
         from candidates c
         join candidate_parts p on p.candidate_id = c.id
         left join morphemes m on m.id = p.root_id
         left join affixes a on a.id = p.affix_id
         left join morpheme_senses s on s.id = p.sense_id
        where c.form = $1 order by p.position`,
      [form],
    );
  }

  /** The one value of a query that selects `value`. */
  async function scalar(sql: string): Promise<string> {
    const rows = await database.dataSource.query<{ value: string }[]>(sql);

    return rows.map(({ value }) => value).join(",");
  }

  /** How many senses have a member. */
  async function sensesWithMembers(): Promise<number> {
    return Number(
      await scalar(
        "select count(distinct sense_id)::text as value from morpheme_sense_members",
      ),
    );
  }

  /** Every candidate form, sorted. */
  async function forms(): Promise<string[]> {
    const rows = await database.dataSource.query<{ form: string }[]>(
      "select form from candidates order by form",
    );

    return rows.map(({ form }) => form);
  }

  beforeAll(async () => {
    const words = await readFile(WORDS_FIXTURE, "utf8");
    const bases = await readFile(BASES_FIXTURE, "utf8");

    wordLines = words.split("\n").filter(Boolean);
    baseLines = bases.split("\n").filter(Boolean);
    database = await startDatabaseTestingModule({
      database: SempientorDatabaseModule,
      entities: [...SEMPIENTOR_DATABASE_ENTITIES],
      extensions: ["vector"],
      imports: [
        IngestionModule,
        MorphemizeModule,
        DiscoverAffixesModule,
        ClusterAffixSensesModule,
        ComposeCandidatesModule,
      ],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
    service = database.module.get(ComposeCandidatesService);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table surveys, ingestion_checkpoints, affixes, morphemes, senses, pronunciations, words cascade",
    );
    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(stream([...wordLines, ...baseLines]), "jsonl"),
      );
    await database.module
      .get(MorphemizeService)
      .morphemizeFile(await writeStreamFile(stream(wordLines), "jsonl"));
    await addSingWord(database.dataSource);
    await database.module.get(DiscoverAffixesService).discoverAffixes();
    await splitsFromWordAffixes(database.dataSource);

    const senses = await database.dataSource.query<
      { id: string; lemma: string; position: number }[]
    >(
      `select s.id, w.lemma, s.position from senses s join words w on w.id = s.word_id
        order by w.lemma, s.position`,
    );

    // Hand-built vectors are the disclosed test input that makes the clusters.
    await database.dataSource.query(
      `update senses set embedding = v.vector::halfvec(${WIDTH}),
              embedding_model = $3, embedding_dimensions = ${WIDTH}, embedding_version = 'test'
         from unnest($1::uuid[], $2::text[]) as v(id, vector) where senses.id = v.id`,
      [
        senses.map(({ id }) => id),
        senses
          .map(({ lemma, position }) =>
            vectorOf(directionOf(lemma, position), position),
          )
          .map((vector) => vectorLiteral(vector)),
        MODEL,
      ],
    );
    await database.module
      .get(ClusterAffixSensesService)
      .clusterAffixSenses({ embeddingModel: MODEL, minimumWords: 1 });
  });

  afterAll(async () => {
    await removeLineFiles();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  /** The sense of the affix `form` at `position`. */
  async function senseOf(form: string, position: number): Promise<string> {
    const [row] = await database.dataSource.query<{ id: string }[]>(
      `select s.id from morpheme_senses s join affixes e on e.id = s.affix_id
        where e.form = $1 and s.position = $2`,
      [form, position],
    );

    return row?.id ?? "";
  }

  it("applies each sense to the roots whose part of speech its members show it selects", async () => {
    expect.hasAssertions();

    const { senses } = await service.composeCandidates();

    expect(
      senses.map(
        ({ form, position, produces, selects }) =>
          `${form}/${position}: ${selects.join(",")} > ${produces.join(",")}`,
      ),
    ).toStrictEqual([
      "un/0: verb > verb",
      "un/1: adj > adj",
      "er/0: adj > adj",
      "er/1: verb > noun",
    ]);
    await expect(forms()).resolves.toStrictEqual([
      "fairer",
      "kinder",
      "newer",
      "singer",
      "unfair",
      "unkind",
      "unnew",
      "unsinge",
      "unwrap",
      "wraper",
    ]);
  });

  it("records the specific sense applied on the affix part and none on the root", async () => {
    expect.hasAssertions();

    await service.composeCandidates();

    await expect(partsOf("unkind")).resolves.toStrictEqual([
      {
        form: "un",
        kind: "prefix",
        senseAffixId: expect.any(String) as string,
        senseId: await senseOf("un", 1),
      },
      { form: "kind", kind: "root", senseAffixId: null, senseId: null },
    ]);

    const singer = await partsOf("singer");

    expect(singer.map(({ form }) => form)).toStrictEqual(["singe", "er"]);

    const [, singerAffix] = await partsOf("singer");
    const [, kinderAffix] = await partsOf("kinder");

    expect(singerAffix?.senseId).toBe(await senseOf("er", 1));
    expect(kinderAffix?.senseId).toBe(await senseOf("er", 0));
  });

  it("never applies a sense to a root of a part of speech it does not select", async () => {
    expect.hasAssertions();

    await service.composeCandidates();

    // `-er` forms agents from verbs and comparatives from adjectives, never crosswise.
    await expect(forms()).resolves.not.toContain("kinderer");

    const formsOf = async (position: number): Promise<string[]> => {
      const rows = await database.dataSource.query<{ form: string }[]>(
        `select c.form from candidates c
           join candidate_parts p on p.candidate_id = c.id and p.sense_id is not null
           join morpheme_senses s on s.id = p.sense_id
           join affixes a on a.id = s.affix_id
          where a.form = 'er' and s.position = $1 order by c.form`,
        [position],
      );

      return rows.map(({ form }) => form);
    };

    await expect(formsOf(0)).resolves.toStrictEqual([
      "fairer",
      "kinder",
      "newer",
    ]);
    await expect(formsOf(1)).resolves.toStrictEqual(["singer", "wraper"]);
  });

  it("keeps every part's sense on the part's own affix", async () => {
    expect.hasAssertions();

    await service.composeCandidates();

    await expect(
      scalar(
        "select count(*)::text as value from candidate_parts where sense_id is not null",
      ),
    ).resolves.toBe("10");
    await expect(
      database.dataSource.query(
        `select 1 from candidate_parts p join morpheme_senses s on s.id = p.sense_id
          where s.affix_id is distinct from p.affix_id`,
      ),
    ).resolves.toStrictEqual([]);
  });

  it("keeps the heaviest sense's derivation of an ambiguous form, and never rewrites it", async () => {
    expect.hasAssertions();

    const verbSense = await senseOf("un", 0);
    const adjectiveSense = await senseOf("un", 1);

    // Disclosed test input: `unfair` realizes the verb sense, which then also selects adjectives.
    await database.dataSource.query(
      `update morpheme_sense_members set sense_id = $1
        where sense_id = $2 and word_sense_id in (
          select s.id from senses s join words w on w.id = s.word_id where w.lemma = 'unfair')`,
      [verbSense, adjectiveSense],
    );

    const first = await service.composeCandidates();

    const [firstAffix] = await partsOf("unkind");

    expect(firstAffix?.senseId).toBe(verbSense);

    await database.dataSource.query(
      "update morpheme_sense_members set sense_id = $1 where sense_id = $2",
      [adjectiveSense, verbSense],
    );

    const second = await service.composeCandidates();

    const [secondAffix] = await partsOf("unkind");

    expect(secondAffix?.senseId).toBe(verbSense);
    expect(first.candidatesCreated).toBe(10);
    expect(second.candidatesCreated).toBe(0);
    await expect(forms()).resolves.toHaveLength(10);
  });

  /** Moves the occurrences of `un` in the named words to the sense `senseId`. */
  async function moveMembers(lemmas: string[], senseId: string): Promise<void> {
    await database.dataSource.query(
      `update morpheme_sense_members set sense_id = $1
        where affix_id = (select affix_id from morpheme_senses where id = $1)
          and word_affix_id in (
          select l.id from word_affixes l
            join words w on w.id = l.word_id
           where w.lemma = any($2::text[]) and l.affix_id = morpheme_sense_members.affix_id)`,
      [senseId, lemmas],
    );
  }

  /** The affix id of the part of the candidate `form` that carries a sense. */
  async function affixOf(form: string): Promise<string> {
    const rows = await database.dataSource.query<{ id: string }[]>(
      `select p.affix_id as id from candidates c
         join candidate_parts p on p.candidate_id = c.id
        where c.form = $1 and p.sense_id is not null`,
      [form],
    );

    return rows.map(({ id }) => id).join(",");
  }

  /** Adds an unattested affix, with no morphemes row, a sense, and a word per base. */
  async function addAffix(
    id: string,
    form: string,
    bases: string[],
    kind: "prefix" | "suffix" = "prefix",
  ): Promise<void> {
    await scalar(
      `insert into affixes (id, form, kind, language) values ('${id}', '${form}', '${kind}', 'en') returning id::text as value`,
    );

    const sense = await scalar(
      `insert into morpheme_senses (affix_id, position) values ('${id}', 0) returning id::text as value`,
    );

    for (const base of bases) {
      await scalar(
        `insert into morphemes (form, kind, language) values ('${base}', 'root', 'en')
           on conflict on constraint morphemes_natural_key do update set form = excluded.form
         returning id::text as value`,
      );

      const stem = await scalar(
        `insert into words (language, lemma, part_of_speech, etymology_number)
         values ('en', '${base}', 'adj', 0)
           on conflict on constraint words_natural_key do update set lemma = excluded.lemma
         returning id::text as value`,
      );
      const word = await scalar(
        `insert into words (language, lemma, part_of_speech, etymology_number)
         values ('en', '${form}+${base}', 'adj', 0) returning id::text as value`,
      );
      const link = await scalar(
        `insert into word_affixes (word_id, affix_id, stem, stem_word_id)
         values ('${word}', '${id}', '${base}', '${stem}') returning id::text as value`,
      );

      await scalar(
        `insert into morpheme_sense_members (word_affix_id, affix_id, sense_id)
         values ('${link}', '${id}', '${sense}') returning id::text as value`,
      );
    }
  }

  /** Runs twice, flipping the weights between, and returns what each run made. */
  async function composeThenFlip(
    flip: () => Promise<void>,
  ): Promise<{ created: number; rerun: number; weights: string[] }> {
    const first = await service.composeCandidates();

    await flip();

    const second = await service.composeCandidates();

    return {
      created: first.candidatesCreated,
      rerun: second.candidatesCreated,
      weights: first.senses.map(
        ({ form, position, weight }) => `${form}/${position}:${weight}`,
      ),
    };
  }

  it("breaks a tie in weight by the lower sense position, and keeps it on a rerun", async () => {
    expect.hasAssertions();

    const verbSense = await senseOf("un", 0);
    const adjectiveSense = await senseOf("un", 1);

    // Disclosed test input: three occurrences each, both senses selecting adjectives and verbs.
    await moveMembers(["unfair"], verbSense);
    await moveMembers(["unclear"], adjectiveSense);

    const { created, rerun, weights } = await composeThenFlip(async () => {
      await moveMembers(["undo", "unwrap"], adjectiveSense);
    });

    // The two `un` senses start tied, so only the position can decide.
    expect(weights).toStrictEqual(["un/0:3", "un/1:3", "er/0:1", "er/1:1"]);

    const un = await service.composeCandidates({ form: "un" });

    expect(un.senses.slice(0, 2).map(({ weight }) => weight)).toStrictEqual([
      5, 1,
    ]);
    expect(created).toBeGreaterThan(0);
    expect(rerun).toBe(0);

    const [affix] = await partsOf("unkind");

    expect(affix?.senseId).toBe(verbSense);
  });

  it("breaks a tie in weight and position by the lower morpheme id, and keeps it on a rerun", async () => {
    expect.hasAssertions();

    // Disclosed test input: `qa` and `q` each form `qaxfoo`, with equal weight and position.
    // The lower id belongs to `qa`, which sorts after `q`, so the order is not alphabetical.
    await addAffix(`${LOWER_ID}1`, "qa", ["xfoo"]);
    await addAffix(`${LOWER_ID}2`, "q", ["axfoo"]);

    const { created, rerun, weights } = await composeThenFlip(async () => {
      await database.dataSource.query(
        `delete from morpheme_sense_members where affix_id = '${LOWER_ID}1'`,
      );
    });

    expect(weights.filter((entry) => entry.startsWith("q"))).toStrictEqual([
      "qa/0:1",
      "q/0:1",
    ]);
    expect(created).toBeGreaterThan(0);
    expect(rerun).toBe(0);
    await expect(affixOf("qaxfoo")).resolves.toBe(`${LOWER_ID}1`);
  });

  it("keeps the heavier of two affixes that spell one form, and keeps it on a rerun", async () => {
    expect.hasAssertions();

    // Disclosed test input: `q` has three occurrences and the higher id, `qa` one and the lower.
    await addAffix(`${LOWER_ID}1`, "qa", ["xfoo"]);
    await addAffix(`${LOWER_ID}2`, "q", ["axfoo", "x1", "x2"]);

    const { created, rerun, weights } = await composeThenFlip(async () => {
      await database.dataSource.query(
        `delete from morpheme_sense_members where affix_id = '${LOWER_ID}2'`,
      );
    });

    expect(weights.filter((entry) => entry.startsWith("q"))).toStrictEqual([
      "q/0:3",
      "qa/0:1",
    ]);
    expect(created).toBeGreaterThan(0);
    expect(rerun).toBe(0);
    await expect(affixOf("qaxfoo")).resolves.toBe(`${LOWER_ID}2`);
  });

  it("adds nothing on a rerun and keeps one survey", async () => {
    expect.hasAssertions();

    const first = await service.composeCandidates();
    const second = await service.composeCandidates();
    const count = await scalar(
      "select count(*)::text as value from candidate_parts",
    );

    expect(second).toMatchObject({
      candidatesCreated: 0,
      surveyId: first.surveyId,
    });
    expect(second.candidatesExisting).toBeGreaterThan(0);
    expect(Number(count)).toBe(first.candidatesCreated * 2);
  });

  it("finds the survey whatever order its parameters are stored in", async () => {
    expect.hasAssertions();

    const id = await scalar(
      `insert into surveys (kind, parameters)
       values ('morphological', '{"minimumProductivity":1,"maximumDepth":1,"maximumCandidatesPerSense":50000,"language":"en","form":"un"}') returning id::text as value`,
    );
    const { surveyId } = await service.composeCandidates({
      form: "un",
      language: "en",
    });
    const count = await scalar("select count(*)::text as value from surveys");

    expect(surveyId).toBe(id);
    expect(count).toBe("1");
  });

  it("composes only the affix asked for, as a survey of its own", async () => {
    expect.hasAssertions();

    const all = await service.composeCandidates();
    const only = await service.composeCandidates({ form: "er" });

    expect(only.surveyId).not.toBe(all.surveyId);
    expect(only.senses.map(({ form }) => form)).toStrictEqual(["er", "er"]);
    expect(only.candidatesCreated).toBe(5);
  });

  it("skips a sense whose members show no root to attach to", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "delete from words where lemma in ('fair', 'kind', 'new', 'wrap', 'singe', 'sing')",
    );

    const summary = await service.composeCandidates();

    expect(summary).toMatchObject({ candidatesCreated: 0, senses: [] });
    expect(summary.sensesSkipped).toBe(await sensesWithMembers());
  });

  it("composes from a discovered affix that no morphemes row names and Wiktionary does not attest", async () => {
    expect.hasAssertions();

    await addAffix(`${LOWER_ID}3`, "etry", ["fair", "kind"], "suffix");

    const { senses } = await service.composeCandidates({ form: "etry" });

    await expect(
      scalar(
        "select count(*)::text as value from morphemes where form = 'etry'",
      ),
    ).resolves.toBe("0");
    await expect(
      scalar("select attested::text as value from affixes where form = 'etry'"),
    ).resolves.toBe("false");
    expect(senses).toMatchObject([
      {
        affixId: `${LOWER_ID}3`,
        form: "etry",
        kind: "suffix",
        produces: ["adj"],
        selects: ["adj"],
        weight: 2,
      },
    ]);
    await expect(forms()).resolves.toStrictEqual(
      ["fair", "kind", "new"].map((base) => `${base}${DISCOVERED}`),
    );
    await expect(partsOf(`fair${DISCOVERED}`)).resolves.toMatchObject([
      { form: "fair", kind: "root", senseId: null },
      { form: "etry", kind: "suffix", senseAffixId: `${LOWER_ID}3` },
    ]);
  });

  it("selects the part of speech of every word spelled as the stem, and none when no word is", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      "update word_affixes set stem = 'zzz' where affix_id in (select id from affixes where form = 'un')",
    );

    const { senses, sensesSkipped } = await service.composeCandidates();

    expect(senses.map(({ form }) => form)).toStrictEqual(["er", "er"]);
    expect(sensesSkipped).toBe((await sensesWithMembers()) - 2);
  });

  it("selects every part of speech of a stem spelled by a noun and a verb, not only the first", async () => {
    expect.hasAssertions();

    await addAffix(`${LOWER_ID}4`, "ish", ["dig"], "suffix");
    await database.dataSource.query(
      "update words set part_of_speech = 'noun' where lemma = 'dig'",
    );
    await database.dataSource.query(
      "insert into words (language, lemma, part_of_speech, etymology_number) values ('en', 'dig', 'verb', 1)",
    );

    const { senses } = await service.composeCandidates({ form: "ish" });

    expect(senses).toMatchObject([{ form: "ish", selects: ["noun", "verb"] }]);
  });

  it("stacks affixes to the depth asked for, each on a base of the part of speech it selects", async () => {
    expect.hasAssertions();

    const { senses } = await service.composeCandidates({ maximumDepth: 2 });
    const everything = await forms();
    const stacked = everything.filter((form) => !SHALLOW.has(form));

    expect(stacked).toStrictEqual(STACKED_FORMS);
    expect(senses.some(({ depth }) => depth === 2)).toBe(true);
    // `singer` is a noun, which no sense selects, so nothing builds on it.
    expect(stacked.some((form) => form.startsWith("singer"))).toBe(false);
    await expect(partsOf("unkinder")).resolves.toMatchObject([
      { form: "un", senseId: await senseOf("un", 1) },
      { form: "kind", senseId: null },
      { form: "er", senseId: await senseOf("er", 0) },
    ]);
  });

  it("never carries more affixes than the depth cap", async () => {
    expect.hasAssertions();

    await service.composeCandidates({ maximumDepth: 3 });

    const counts = await database.dataSource.query<{ affixes: number }[]>(
      `select count(*)::int as affixes from candidate_parts p
        where p.affix_id is not null
        group by p.candidate_id order by 1 desc limit 1`,
    );

    expect(counts[0]?.affixes).toBe(3);
    await expect(forms()).resolves.toContain("unununkind");
    await expect(forms()).resolves.not.toContain("ununununkind");
  });

  it("keeps the shallowest derivation of a form that deeper stacking reaches again, and keeps it on a rerun", async () => {
    expect.hasAssertions();

    // Disclosed test input: synthetic prefixes `n` and `u` select adjectives. `u` on `nkind`
    // spells `unkind` at depth two (u, n, kind), which `un` on `kind` already spelled at depth one.
    await addAffix(`${LOWER_ID}1`, "n", ["kind"]);
    await addAffix(`${LOWER_ID}2`, "u", ["kind"]);

    const first = await service.composeCandidates({ maximumDepth: 2 });
    const parts = await partsOf("unkind");
    const rerun = await service.composeCandidates({ maximumDepth: 2 });

    await expect(forms()).resolves.toContain("nkind");
    expect(parts.map(({ form }) => form)).toStrictEqual(["un", "kind"]);
    expect(parts[0]?.senseId).toBe(await senseOf("un", 1));
    expect(first.senses.some(({ depth }) => depth === 2)).toBe(true);
    expect(rerun.candidatesCreated).toBe(0);
    await expect(partsOf("unkind")).resolves.toStrictEqual(parts);
  });

  it("leaves out senses with fewer members than the productivity threshold", async () => {
    expect.hasAssertions();

    const { senses, sensesUnproductive } = await service.composeCandidates({
      minimumProductivity: 2,
    });

    expect(senses.map(({ form }) => form)).toStrictEqual(["un", "un"]);
    expect(sensesUnproductive).toBe(2);
    await expect(forms()).resolves.toStrictEqual([
      "unfair",
      "unkind",
      "unnew",
      "unsinge",
      "unwrap",
    ]);
  });

  it("caps the bases a sense uses and reports the truncation", async () => {
    expect.hasAssertions();

    const { senses } = await service.composeCandidates({
      maximumCandidatesPerSense: 1,
    });

    expect(senses.every(({ truncated }) => truncated)).toBe(true);
    // Each sense keeps only the first root in form order: `fair` for adjectives, `singe` for verbs.
    await expect(forms()).resolves.toStrictEqual([
      "fairer",
      "singer",
      "unfair",
      "unsinge",
    ]);
  });

  it("records the limits as the survey's parameters, one survey per set of limits", async () => {
    expect.hasAssertions();

    const shallow = await service.composeCandidates();
    const deep = await service.composeCandidates({ maximumDepth: 2 });
    const again = await service.composeCandidates({
      maximumDepth: 2,
      minimumProductivity: 1,
    });
    const [row] = await database.dataSource.query<{ parameters: unknown }[]>(
      "select parameters from surveys where id = $1",
      [deep.surveyId],
    );

    expect(row?.parameters).toStrictEqual({
      language: "en",
      maximumCandidatesPerSense: 50_000,
      maximumDepth: 2,
      minimumProductivity: 1,
    });
    expect(deep.surveyId).not.toBe(shallow.surveyId);
    expect(again.surveyId).toBe(deep.surveyId);
    expect(again.candidatesCreated).toBe(0);
  });

  it("rejects limits that are not positive whole numbers or exceed the depth limit", async () => {
    await expect(
      service.composeCandidates({ maximumDepth: 0 }),
    ).rejects.toBeInstanceOf(ZodError);
    await expect(
      service.composeCandidates({ maximumDepth: 5 }),
    ).rejects.toBeInstanceOf(ZodError);
    await expect(
      service.composeCandidates({ minimumProductivity: 0.5 }),
    ).rejects.toBeInstanceOf(ZodError);
  });

  it("rejects an unknown input field", async () => {
    await expect(
      service.composeCandidates({ unknown: true } as never),
    ).rejects.toBeInstanceOf(ZodError);
  });

  /** The candidates of the survey with the lemmas and parts of speech that occupy them. */
  async function occupants(): Promise<Record<string, string[]>> {
    const rows = await database.dataSource.query<
      { form: string; occupant: null | string }[]
    >(
      `select c.form, w.lemma || '/' || w.part_of_speech as occupant
         from candidates c
         left join occupancies o on o.candidate_id = c.id
         left join words w on w.id = o.word_id
        order by c.form, 2`,
    );
    const byForm: Record<string, string[]> = {};

    for (const { form, occupant } of rows) {
      byForm[form] = [...(byForm[form] ?? []), ...(occupant ? [occupant] : [])];
    }

    return byForm;
  }

  it("generates a known blocked derivation and links it to its occupant", async () => {
    expect.hasAssertions();

    // The occupants are genuine fixture entries: unfair, unkind, unwrap, newer and singer.
    const summary = await service.composeCandidates();

    await expect(occupants()).resolves.toStrictEqual({
      fairer: [],
      kinder: [],
      newer: ["newer/adj"],
      singer: ["singer/noun"],
      unfair: ["unfair/adj"],
      unkind: ["unkind/adj"],
      unnew: [],
      unsinge: [],
      unwrap: ["unwrap/verb"],
      wraper: [],
    });
    expect(summary).toMatchObject({
      candidatesGap: 5,
      candidatesOccupied: 5,
      occupanciesCreated: 5,
    });
    // Both are kept: the candidate with its parts, and the word.
    await expect(partsOf("unkind")).resolves.toHaveLength(2);
    await expect(
      scalar("select lemma as value from words where lemma = 'unkind'"),
    ).resolves.toBe("unkind");
  });

  it("adds no occupancy on a rerun and reports the same counts", async () => {
    expect.hasAssertions();

    await service.composeCandidates();

    const rerun = await service.composeCandidates();

    expect(rerun).toMatchObject({
      candidatesCreated: 0,
      candidatesGap: 5,
      candidatesOccupied: 5,
      occupanciesCreated: 0,
    });
    await expect(
      scalar("select count(*)::text as value from occupancies"),
    ).resolves.toBe("5");
  });

  it("links a word attested after the survey, and leaves the candidate as it was", async () => {
    expect.hasAssertions();

    await database.dataSource.query("delete from words where lemma = 'unkind'");

    const first = await service.composeCandidates();
    const [before] = await database.dataSource.query<{ id: string }[]>(
      "select id from candidates where form = 'unkind'",
    );

    expect(first).toMatchObject({ candidatesGap: 6, candidatesOccupied: 4 });

    await database.module
      .get(IngestionService)
      .ingestFile(
        await writeStreamFile(
          stream(wordLines.filter((line) => line.includes('"unkind"'))),
          "jsonl",
        ),
      );

    const second = await service.composeCandidates();
    const [after] = await database.dataSource.query<{ id: string }[]>(
      "select id from candidates where form = 'unkind'",
    );

    expect(second).toMatchObject({
      candidatesCreated: 0,
      candidatesGap: 5,
      candidatesOccupied: 5,
      occupanciesCreated: 1,
    });
    expect(after?.id).toBe(before?.id);
  });

  it("keeps the candidate as a gap when its occupant word is deleted", async () => {
    expect.hasAssertions();

    await service.composeCandidates();
    await database.dataSource.query("delete from words where lemma = 'singer'");

    const rerun = await service.composeCandidates();

    expect(rerun).toMatchObject({
      candidatesCreated: 0,
      candidatesGap: 6,
      candidatesOccupied: 4,
      occupanciesCreated: 0,
    });
    await expect(occupants()).resolves.toMatchObject({ singer: [] });
  });

  it("links every homograph, but only a word of the same language spelled exactly the same", async () => {
    expect.hasAssertions();

    // Synthetic rows, disclosed: a noun homograph of unkind, a capitalized and a German form.
    await database.dataSource.query(
      `insert into words (language, lemma, part_of_speech, etymology_number)
       values ('en', 'unkind', 'noun', 1), ('en', 'Fairer', 'noun', 0),
              ('de', 'kinder', 'noun', 0)`,
    );

    const summary = await service.composeCandidates();
    const byForm = await occupants();

    expect(byForm["unkind"]).toStrictEqual(["unkind/adj", "unkind/noun"]);
    expect(byForm["fairer"]).toStrictEqual([]);
    expect(byForm["kinder"]).toStrictEqual([]);
    expect(summary).toMatchObject({
      candidatesGap: 5,
      candidatesOccupied: 5,
      occupanciesCreated: 6,
    });
  });
});
