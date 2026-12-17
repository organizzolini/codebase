import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../../../testing/affirmancy-database.fixture";
import { GrammarService } from "../../../grammar/grammar.service";
import { AstrologyService } from "../../../subject/modules/subject/modules/astrology/astrology.service";
import { BodyService } from "../../../subject/modules/subject/modules/body/body.service";
import { ChakraService } from "../../../subject/modules/subject/modules/body/modules/chakra/chakra.service";
import { HandService } from "../../../subject/modules/subject/modules/body/modules/hand/hand.service";
import { CardService } from "../../../subject/modules/subject/modules/card/card.service";
import { ChristianityService } from "../../../subject/modules/subject/modules/christianity/christianity.service";
import { ElementService } from "../../../subject/modules/subject/modules/element/element.service";
import { KabbalahService } from "../../../subject/modules/subject/modules/kabbalah/kabbalah.service";
import { KabbalahWorldService } from "../../../subject/modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.service";
import { PitchService } from "../../../subject/modules/subject/modules/music/modules/pitch/pitch.service";
import { SolfeggioService } from "../../../subject/modules/subject/modules/music/modules/solfeggio/solfeggio.service";
import { MusicService } from "../../../subject/modules/subject/modules/music/music.service";
import { RuneService } from "../../../subject/modules/subject/modules/rune/rune.service";
import { SUBJECT_ENTITIES } from "../../../subject/subject.constants";

import { DatabaseSeedingService } from "./database-seeding.service";
import { slugify } from "./database-seeding.utilities";

import type { SubjectType } from "../../../subject/modules/subject/subject-type.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

let database: DatabaseTestingModule;

/** The number of subjects of every type, which is zero once a failed seed has rolled back. */
async function countSubjects(): Promise<number> {
  let total = 0;

  for (const entity of SUBJECT_ENTITIES) {
    total += await database.dataSource.getRepository(entity).count();
  }

  return total;
}

/** Seeds every module in the documented order, in one transaction, as the seed command does. */
async function seedEveryModule(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await database.module.get(KabbalahWorldService).seed(entityManager);
      await database.module.get(ElementService).seed(entityManager);
      await database.module.get(AstrologyService).seed(entityManager);
      await database.module.get(SolfeggioService).seed(entityManager);
      await database.module.get(ChakraService).seed(entityManager);
      await database.module.get(KabbalahService).seed(entityManager);
      await database.module.get(RuneService).seed(entityManager);
      await database.module.get(CardService).seed(entityManager);
      await database.module.get(BodyService).seed(entityManager);
      await database.module.get(HandService).seed(entityManager);
      await database.module.get(ChristianityService).seed(entityManager);
      await database.module.get(MusicService).seed(entityManager);
      await database.module.get(GrammarService).seed(entityManager);
    },
  );
}

/** Subjects whose stated slug differs from their name's slug. */
const STATED_SLUG_COUNT = 112;

/** The pipeline's tables, which the seed never writes. */
const PIPELINE_TABLE_NAMES = ["affirmations"];

/** Names deliberately not in Title Case, each with its reason. */
const UNTITLED_NAME_ALLOW_LIST: ReadonlyMap<string, string> = new Map();

/** U+FE0F, which colors a character without making a new emoji. */
const VARIATION_SELECTOR_SIXTEEN = "\uFE0F";

/** The colored circles and squares, which only a color may use. */
const COLORED_SHAPE_PATTERN =
  /[\u{1F7E0}-\u{1F7EB}\u{1F534}\u{1F535}\u{26AA}\u{26AB}\u{2B1B}\u{2B1C}]/u;

/** An emoji-presentation character not followed by U+FE0E, which asks for text. */
const EMOJI_PRESENTATION_PATTERN = /\p{Emoji_Presentation}(?!\uFE0E)/u;

/** The kebab-case form: lower-case ASCII words joined by single hyphens. */
const KEBAB_CASE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Whether a symbol would show as an emoji: it has U+FE0F or an unqualified default-emoji glyph. */
function isEmojiPresentation(symbol: string): boolean {
  return (
    symbol.includes(VARIATION_SELECTOR_SIXTEEN) ||
    EMOJI_PRESENTATION_PATTERN.test(symbol)
  );
}

/** Every name and slug of every table that has both, tagged with its table. */
async function listNamesAndSlugs(): Promise<
  { name: string; slug: string; tableName: string }[]
> {
  const tables: { table_name: string }[] = await database.dataSource.query(
    `SELECT table_name FROM information_schema.columns
      WHERE table_schema = $1 AND column_name IN ('name', 'slug')
      GROUP BY table_name HAVING count(*) = 2 ORDER BY table_name`,
    [SCHEMA_NAME],
  );
  const rows: { name: string; slug: string; tableName: string }[] = [];

  for (const { table_name: tableName } of tables) {
    const tableRows: { name: string; slug: string }[] =
      await database.dataSource.query(
        `SELECT name, slug FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY name`,
      );

    rows.push(...tableRows.map((row) => ({ ...row, tableName })));
  }

  return rows;
}

/** Every subject of every type, with the emoji, note and symbol it stores. */
async function listSubjectLabels(): Promise<
  {
    emoji: string;
    name: string;
    note: null | string;
    subjectType: string;
    symbol: null | string;
  }[]
> {
  const rows: Awaited<ReturnType<typeof listSubjectLabels>> = [];

  for (const entity of SUBJECT_ENTITIES) {
    const subjects = await database.dataSource
      .getRepository(entity)
      .find({ order: { rank: "ASC" } });

    rows.push(
      ...subjects.map(({ emoji, name, note, symbol }) => ({
        emoji,
        name,
        note,
        subjectType: entity.subjectType,
        symbol,
      })),
    );
  }

  return rows;
}

/** Every stated symbol of every table that has the column, lookups and subjects alike. */
async function listSymbols(): Promise<
  { name: string; symbol: string; tableName: string }[]
> {
  const tables: { table_name: string }[] = await database.dataSource.query(
    `SELECT table_name FROM information_schema.columns
      WHERE table_schema = $1 AND column_name = 'symbol' ORDER BY table_name`,
    [SCHEMA_NAME],
  );
  const rows: { name: string; symbol: string; tableName: string }[] = [];

  for (const { table_name: tableName } of tables) {
    const tableRows: { name: string; symbol: string }[] =
      await database.dataSource.query(
        `SELECT name, symbol FROM "${SCHEMA_NAME}"."${tableName}"
          WHERE symbol IS NOT NULL ORDER BY name`,
      );

    rows.push(...tableRows.map((row) => ({ ...row, tableName })));
  }

  return rows;
}

/** Every row of every table, so two snapshots can be compared. */
async function snapshotEveryTable(): Promise<Record<string, unknown[]>> {
  const snapshot: Record<string, unknown[]> = {};

  for (const { tableName } of database.dataSource.entityMetadatas) {
    snapshot[tableName] = await database.dataSource.query(
      `SELECT * FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY id`,
    );
  }

  return snapshot;
}

/** How many subjects each type holds once every module has seeded. */
const SUBJECT_COUNTS: Readonly<Record<SubjectType, number>> = {
  "angelic-choir": 9,
  "astrology-aspect": 18,
  "astrology-asteroid": 6,
  "astrology-decan": 3,
  "astrology-house": 12,
  "astrology-node": 2,
  "astrology-planet": 10,
  "astrology-sign": 13,
  "astrology-sign-decan": 36,
  "body-region": 12,
  chakra: 7,
  color: 14,
  element: 20,
  gemstone: 12,
  "guidonian-hand-position": 20,
  "hand-phalanx": 15,
  "hand-region": 8,
  "hebrew-letter": 22,
  hexachord: 3,
  "kabbalah-world": 4,
  "lenormand-card": 38,
  metal: 7,
  modality: 3,
  number: 32,
  "palm-line": 17,
  pitch: 128,
  polarity: 2,
  rune: 24,
  sefirah: 10,
  sin: 7,
  solfeggio: 7,
  "tarot-card": 78,
  virtue: 7,
  weekday: 7,
};

describe("seeding every module", () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [
        AstrologyService,
        BodyService,
        CardService,
        ChakraService,
        ChristianityService,
        DatabaseSeedingService,
        ElementService,
        GrammarService,
        HandService,
        KabbalahService,
        KabbalahWorldService,
        MusicService,
        PitchService,
        RuneService,
        SolfeggioService,
      ],
    });
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it("fails naming the sign when the body regions are seeded before astrology, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(BodyService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Aries.");

    await expect(countSubjects()).resolves.toBe(0);
  });

  it("fails naming the planet when the hand is seeded before astrology, leaving nothing behind", async () => {
    await expect(
      database.dataSource.transaction(async (entityManager) => {
        await database.module.get(HandService).seed(entityManager);
      }),
    ).rejects.toThrow("There is no seeded row named Venus.");

    await expect(countSubjects()).resolves.toBe(0);
  });

  it("seeds Christianity on its own, with nothing from another module", async () => {
    await database.dataSource.transaction(async (entityManager) => {
      await database.module.get(ChristianityService).seed(entityManager);
    });

    const choirs: unknown = await database.dataSource.query(
      `SELECT count(*) AS total FROM "${SCHEMA_NAME}"."angelic_choirs"`,
    );

    expect(choirs).toStrictEqual([{ total: "9" }]);
  });

  it(
    "seeds every module in the documented order, twice, and the second run changes nothing",
    async () => {
      await seedEveryModule();

      const before = await snapshotEveryTable();

      await seedEveryModule();

      await expect(snapshotEveryTable()).resolves.toStrictEqual(before);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "leaves every table filled",
    async () => {
      const emptyTables: string[] = [];

      for (const [tableName, rows] of Object.entries(
        await snapshotEveryTable(),
      )) {
        if (rows.length === 0 && !PIPELINE_TABLE_NAMES.includes(tableName)) {
          emptyTables.push(tableName);
        }
      }

      expect(emptyTables).toStrictEqual([]);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "holds as many subjects of each type as the earlier design held in its categories",
    async () => {
      const counts = Object.fromEntries(
        await Promise.all(
          SUBJECT_ENTITIES.map(
            async (entity) =>
              [
                entity.subjectType,
                await database.dataSource.getRepository(entity).count(),
              ] as const,
          ),
        ),
      );

      expect(counts).toStrictEqual(SUBJECT_COUNTS);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "gives every subject a non-empty emoji and note",
    async () => {
      const labels = await listSubjectLabels();
      const blank = labels.filter(
        ({ emoji, note }) => emoji.trim() === "" || (note ?? "").trim() === "",
      );

      expect(labels).toHaveLength(
        Object.values(SUBJECT_COUNTS).reduce((sum, count) => sum + count, 0),
      );
      expect(blank).toStrictEqual([]);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "never repeats an emoji across the subject tables, ignoring variation selectors",
    async () => {
      const namesByEmoji = new Map<string, string[]>();

      for (const { emoji, name, subjectType } of await listSubjectLabels()) {
        const key = emoji.replaceAll(VARIATION_SELECTOR_SIXTEEN, "");

        namesByEmoji.set(key, [
          ...(namesByEmoji.get(key) ?? []),
          `${subjectType}/${name}`,
        ]);
      }

      const repeated = [...namesByEmoji].filter(
        ([, names]) => names.length > 1,
      );

      expect(repeated).toStrictEqual([]);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "gives every subject a note of at least four words ending in a full stop",
    async () => {
      const labels = await listSubjectLabels();
      const thin = labels.filter(
        ({ note }) =>
          (note ?? "").trim().split(/\s+/u).length < 4 ||
          !(note ?? "").endsWith("."),
      );

      expect(
        thin.map(({ name, subjectType }) => `${subjectType}/${name}`),
      ).toStrictEqual([]);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "stores every symbol, of any table, as a text character, never as an emoji",
    async () => {
      const ariesCodePoint = 0x26_48;
      const textSelector = String.fromCodePoint(0xfe_0e);
      const aries = String.fromCodePoint(ariesCodePoint);

      // The pattern must see a bare default-emoji glyph, and accept it asked for text.
      expect(EMOJI_PRESENTATION_PATTERN.test(aries)).toBe(true);
      expect(EMOJI_PRESENTATION_PATTERN.test(`${aries}${textSelector}`)).toBe(
        false,
      );

      const symbols = await listSymbols();
      const emojiSymbols = symbols.filter(({ symbol }) =>
        isEmojiPresentation(symbol),
      );

      expect(
        emojiSymbols.map(({ name, tableName }) => `${tableName}/${name}`),
      ).toStrictEqual([]);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "gives a colored circle or square only to a color, and never to a weekday",
    async () => {
      const labels = await listSubjectLabels();
      const coloredLabels = labels.filter(
        ({ emoji, subjectType }) =>
          COLORED_SHAPE_PATTERN.test(emoji) && subjectType !== "color",
      );

      expect(
        coloredLabels.map(({ name, subjectType }) => `${subjectType}/${name}`),
      ).toStrictEqual([]);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "gives every grammar a unique Title Case name and slug built from its values",
    async () => {
      const grammars: { name: string; slug: string }[] =
        await database.dataSource.query(
          `SELECT name, slug FROM "${SCHEMA_NAME}"."grammars" ORDER BY name`,
        );

      expect(grammars).toHaveLength(16);
      expect(new Set(grammars.map(({ name }) => name)).size).toBe(16);
      expect(new Set(grammars.map(({ slug }) => slug)).size).toBe(16);
      expect(grammars.map(({ name }) => name)).toContain(
        "First Person Singular Present Simple Active Indicative",
      );
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "gives every named table a kebab-case slug",
    async () => {
      const namesAndSlugs = await listNamesAndSlugs();

      expect(namesAndSlugs.length).toBeGreaterThan(0);
      expect(
        namesAndSlugs.filter(({ slug }) => !KEBAB_CASE_PATTERN.test(slug)),
      ).toStrictEqual([]);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "seeds every name in Title Case, except the allow-listed ones",
    async () => {
      const databaseSeedingService = database.module.get(
        DatabaseSeedingService,
      );
      const namesAndSlugs = await listNamesAndSlugs();
      const untitled = namesAndSlugs.filter(
        ({ name }) =>
          name !== databaseSeedingService.toTitleCase(name) &&
          !UNTITLED_NAME_ALLOW_LIST.has(name),
      );

      expect(untitled).toStrictEqual([]);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it("explains every allow-listed name with a reason", () => {
    const databaseSeedingService = database.module.get(DatabaseSeedingService);

    for (const [name, reason] of UNTITLED_NAME_ALLOW_LIST) {
      expect(name).not.toBe(databaseSeedingService.toTitleCase(name));
      expect(reason.length).toBeGreaterThan(0);
    }
  });

  it(
    "derives every slug from its name, apart from the stated overrides",
    async () => {
      const namesAndSlugs = await listNamesAndSlugs();
      const overridden = namesAndSlugs.filter(
        ({ name, slug }) => slug !== slugify(name),
      );

      expect(overridden).toHaveLength(STATED_SLUG_COUNT);
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it(
    "leaves the affirmations table empty, since only a run writes it",
    async () => {
      const snapshot = await snapshotEveryTable();

      for (const tableName of PIPELINE_TABLE_NAMES) {
        expect(snapshot[tableName]).toStrictEqual([]);
      }
    },
    AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  );

  it("has every seeding service expose a public seed entry point", () => {
    for (const service of [
      AstrologyService,
      BodyService,
      CardService,
      ChristianityService,
      ElementService,
      GrammarService,
      HandService,
      KabbalahService,
      MusicService,
    ]) {
      expect(service.prototype).toHaveProperty("seed", expect.any(Function));
    }
  });
});
