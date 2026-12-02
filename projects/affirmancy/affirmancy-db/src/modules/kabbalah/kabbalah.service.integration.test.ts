import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { ElementService } from "../element/element.service";
import { Subject } from "../subject/modules/subject/subject.entity";
import { SubjectService } from "../subject/subject.service";

import { KabbalahService } from "./kabbalah.service";
import { Chakra } from "./modules/chakra/chakra.entity";
import { HebrewLetterClass } from "./modules/hebrew-letter-class/hebrew-letter-class.entity";
import { HebrewLetter } from "./modules/hebrew-letter/hebrew-letter.entity";
import { RuneAett } from "./modules/rune-aett/rune-aett.entity";
import { Rune } from "./modules/rune/rune.entity";
import { Sefirah } from "./modules/sefirah/sefirah.entity";
import { Solfeggio } from "./modules/solfeggio/solfeggio.entity";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";
const FOREIGN_KEY_VIOLATION_CODE = "23503";
const RESTRICT_VIOLATION_CODE = "23001";
const CHECK_VIOLATION_CODE = "23514";

const TABLE_NAMES = [
  "chakras",
  "hebrew_letter_classes",
  "hebrew_letters",
  "rune_aetts",
  "runes",
  "sefirahs",
  "solfeggios",
  "subjects",
];

/** Sefirah, world, color and chakra, as the workbook gives them. */
const SEFIROT = [
  [
    "Kether (Crown)",
    "Atziluth (Emanation)",
    "White",
    "Crown Chakra (Sahasrara)",
  ],
  [
    "Chokmah (Wisdom)",
    "Atziluth (Emanation)",
    "Gray",
    "Third Eye Chakra (Ajna)",
  ],
  [
    "Binah (Understanding)",
    "Atziluth (Emanation)",
    "Black",
    "Third Eye Chakra (Ajna)",
  ],
  ["Chesed (Mercy)", "Briah (Creation)", "Blue", "Throat Chakra (Vishuddha)"],
  [
    "Geburah (Strength)",
    "Briah (Creation)",
    "Red",
    "Throat Chakra (Vishuddha)",
  ],
  [
    "Tiphareth (Beauty)",
    "Briah (Creation)",
    "Yellow",
    "Heart Chakra (Anahata)",
  ],
  [
    "Netzach (Victory)",
    "Yetzirah (Formation)",
    "Green",
    "Heart Chakra (Anahata)",
  ],
  [
    "Hod (Splendor)",
    "Yetzirah (Formation)",
    "Orange",
    "Solar Plexus Chakra (Manipura)",
  ],
  [
    "Yesod (Foundation)",
    "Yetzirah (Formation)",
    "Purple",
    "Sacral Chakra (Svadhisthana)",
  ],
  ["Malkuth (Kingdom)", "Assiah (Action)", "Brown", "Root Chakra (Muladhara)"],
] as const;

/** Chakra, syllable, petals, color, element and Solfeggio tone. */
const CHAKRAS = [
  ["Root Chakra (Muladhara)", "Lam", 4, "Red", "Earth", "Do"],
  ["Sacral Chakra (Svadhisthana)", "Vam", 6, "Orange", "Water", "Re"],
  ["Solar Plexus Chakra (Manipura)", "Ram", 10, "Yellow", "Fire", "Mi"],
  ["Heart Chakra (Anahata)", "Yam", 12, "Green", "Air", "Fa"],
  ["Throat Chakra (Vishuddha)", "Ham", 16, "Blue", "Space", "Sol"],
  ["Third Eye Chakra (Ajna)", "Om", 2, "Purple", "Energy", "La"],
  ["Crown Chakra (Sahasrara)", null, 1000, "White", "Time", "Ti"],
] as const;

/** Tone, pitch, interval, ratio numerator and denominator, mode and function. */
const SOLFEGGIOS = [
  ["Do", "C", "Unison", 1, 1, "Ionian", "Tonic"],
  ["Re", "D", "Major 2nd", 9, 8, "Dorian", "Supertonic"],
  ["Mi", "E", "Major 3rd", 5, 4, "Phrygian", "Mediant"],
  ["Fa", "F", "Perfect 4th", 4, 3, "Lydian", "Subdominant"],
  ["Sol", "G", "Perfect 5th", 3, 2, "Mixolydian", "Dominant"],
  ["La", "A", "Major 6th", 5, 3, "Aeolian", "Submediant"],
  ["Ti", "B", "Major 7th", 15, 8, "Locrian", "Leading tone"],
] as const;

/** Letter, path number, class, what it governs, and its Sefirot. */
const LETTERS = [
  ["Aleph", 11, "Mother", "Air", "Kether (Crown)", "Chokmah (Wisdom)"],
  ["Beth", 12, "Double", "Mercury", "Kether (Crown)", "Binah (Understanding)"],
  ["Gimel", 13, "Double", "Moon", "Kether (Crown)", "Tiphareth (Beauty)"],
  [
    "Daleth",
    14,
    "Double",
    "Venus",
    "Chokmah (Wisdom)",
    "Binah (Understanding)",
  ],
  ["He", 15, "Simple", "Aries", "Chokmah (Wisdom)", "Tiphareth (Beauty)"],
  ["Vav", 16, "Simple", "Taurus", "Chokmah (Wisdom)", "Chesed (Mercy)"],
  [
    "Zayin",
    17,
    "Simple",
    "Gemini",
    "Binah (Understanding)",
    "Tiphareth (Beauty)",
  ],
  [
    "Chet",
    18,
    "Simple",
    "Cancer",
    "Binah (Understanding)",
    "Geburah (Strength)",
  ],
  ["Tet", 19, "Simple", "Leo", "Chesed (Mercy)", "Geburah (Strength)"],
  ["Yod", 20, "Simple", "Virgo", "Chesed (Mercy)", "Tiphareth (Beauty)"],
  ["Kaf", 21, "Double", "Jupiter", "Chesed (Mercy)", "Netzach (Victory)"],
  ["Lamed", 22, "Simple", "Libra", "Geburah (Strength)", "Tiphareth (Beauty)"],
  ["Mem", 23, "Mother", "Water", "Geburah (Strength)", "Hod (Splendor)"],
  ["Nun", 24, "Simple", "Scorpio", "Tiphareth (Beauty)", "Netzach (Victory)"],
  [
    "Samekh",
    25,
    "Simple",
    "Sagittarius",
    "Tiphareth (Beauty)",
    "Yesod (Foundation)",
  ],
  ["Ayin", 26, "Simple", "Capricorn", "Tiphareth (Beauty)", "Hod (Splendor)"],
  ["Pe", 27, "Double", "Mars", "Netzach (Victory)", "Hod (Splendor)"],
  [
    "Tsadi",
    28,
    "Simple",
    "Aquarius",
    "Netzach (Victory)",
    "Yesod (Foundation)",
  ],
  ["Qof", 29, "Simple", "Pisces", "Netzach (Victory)", "Malkuth (Kingdom)"],
  ["Resh", 30, "Double", "Sun", "Hod (Splendor)", "Yesod (Foundation)"],
  ["Shin", 31, "Mother", "Fire", "Hod (Splendor)", "Malkuth (Kingdom)"],
  ["Tav", 32, "Double", "Saturn", "Yesod (Foundation)", "Malkuth (Kingdom)"],
] as const;

/** Rune, glyph, letter and aett. */
const RUNES = [
  ["Fehu (Wealth)", "ᚠ", "F", "First"],
  ["Uruz (Strength)", "ᚢ", "U", "First"],
  ["Thurisaz (Protection)", "ᚦ", "Th", "First"],
  ["Ansuz (Wisdom)", "ᚨ", "A", "First"],
  ["Raidho (Journey)", "ᚱ", "R", "First"],
  ["Kenaz (Knowledge)", "ᚲ", "K", "First"],
  ["Gebo (Partnership)", "ᚷ", "G", "First"],
  ["Wunjo (Joy)", "ᚹ", "W", "First"],
  ["Hagalaz (Transformation)", "ᚺ", "H", "Second"],
  ["Nauthiz (Need)", "ᚾ", "N", "Second"],
  ["Isa (Stillness)", "ᛁ", "I", "Second"],
  ["Jera (Harvest)", "ᛃ", "J/Y", "Second"],
  ["Eihwaz (Connection)", "ᛇ", "Ei", "Second"],
  ["Perth (Mystery)", "ᛈ", "P", "Second"],
  ["Algiz (Protection)", "ᛉ", "Z", "Second"],
  ["Sowilo (Success)", "ᛊ", "S", "Second"],
  ["Tiwaz (Victory)", "ᛏ", "T", "Third"],
  ["Berkano (Growth)", "ᛒ", "B", "Third"],
  ["Ehwaz (Movement)", "ᛖ", "E", "Third"],
  ["Mannaz (Humanity)", "ᛗ", "M", "Third"],
  ["Laguz (Flow)", "ᛚ", "L", "Third"],
  ["Ingwaz (Potential)", "ᛜ", "Ng", "Third"],
  ["Dagaz (Breakthrough)", "ᛞ", "D", "Third"],
  ["Othala (Heritage)", "ᛟ", "O", "Third"],
] as const;

const AETT_NAMES = {
  First: "First: Creation (Frey and Freja)",
  Second: "Second: Transformation (Heimdall and Mordgrud)",
  Third: "Third: Divinity (Tyr and Zisa)",
} as const;

let database: DatabaseTestingModule;
let astrologyService: AstrologyService;
let elementService: ElementService;
let kabbalahService: KabbalahService;
let subjectService: SubjectService;

/** Runs one statement on the schema's tables and returns the error it raised. */
async function failureOf(statement: string): Promise<unknown> {
  return database.dataSource.query(statement).then(
    () => "no error",
    (error: unknown) => error,
  );
}

/** The ids of the rows a statement of the form `SELECT id ...` selects. */
async function idOf(table: string, name: string): Promise<string> {
  const rows: { id: string }[] = await database.dataSource.query(
    `SELECT t.id FROM "${SCHEMA_NAME}"."${table}" t JOIN "${SCHEMA_NAME}"."subjects" s ON s.id = t.subject_id WHERE s.name = '${name}'`,
  );

  return rows[0]?.id ?? "";
}

/** Reads a Hebrew letter with every link, by the name of its subject. */
async function letterNamed(name: string): Promise<HebrewLetter> {
  return database.repository(HebrewLetter).findOneOrFail({
    relations: {
      element: { subject: true },
      firstSefirah: { subject: true },
      letterClass: true,
      planet: { subject: true },
      secondSefirah: { subject: true },
      sign: { subject: true },
      subject: true,
    },
    where: { subject: { name } },
  });
}

/** Runs every seed as the CLI does, in dependency order. */
async function seedAll(): Promise<void> {
  await database.dataSource.transaction(
    async (entityManager: EntityManager) => {
      await subjectService.seed(entityManager);
      await elementService.seed(entityManager);
      await astrologyService.seed(entityManager);
      await kabbalahService.seed(entityManager);
    },
  );
}

/** Every row of the tables this module owns, so two snapshots can be compared. */
async function snapshotTables(columns = "*"): Promise<unknown[][]> {
  return Promise.all(
    TABLE_NAMES.map(async (tableName) => {
      const rows: unknown[] = await database.dataSource.query(
        `SELECT ${columns} FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY id`,
      );

      return rows;
    }),
  );
}

/** Reads a subject by category slug and name. */
async function subjectNamed(
  categorySlug: string,
  name: string,
): Promise<Subject> {
  return database.repository(Subject).findOneOrFail({
    relations: { category: true },
    where: { category: { slug: categorySlug }, name },
  });
}

describe(KabbalahService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [AstrologyService, ElementService, KabbalahService],
    });
    astrologyService = database.module.get(AstrologyService);
    elementService = database.module.get(ElementService);
    kabbalahService = database.module.get(KabbalahService);
    subjectService = database.module.get(SubjectService);
    await seedAll();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  describe("schema", () => {
    it("builds the schema from the migrations alone, leaving nothing for the entities to change", async () => {
      const pending = await database.dataSource.driver
        .createSchemaBuilder()
        .log();

      expect(pending.upQueries.map(({ query }) => query)).toStrictEqual([]);
    });

    it("names the tables in plural snake case", () => {
      const tableNames = database.dataSource.entityMetadatas
        .map(({ tableName }) => tableName)
        .filter((tableName) => TABLE_NAMES.includes(tableName))
        .toSorted();

      expect(tableNames).toStrictEqual(TABLE_NAMES);
    });
  });

  describe("seeding", () => {
    it("holds every subject, typed row and lookup", async () => {
      await expect(database.repository(Sefirah).count()).resolves.toBe(10);
      await expect(database.repository(HebrewLetter).count()).resolves.toBe(22);
      await expect(database.repository(Chakra).count()).resolves.toBe(7);
      await expect(database.repository(Solfeggio).count()).resolves.toBe(7);
      await expect(database.repository(Rune).count()).resolves.toBe(24);
      await expect(
        database.repository(HebrewLetterClass).count(),
      ).resolves.toBe(3);
      await expect(database.repository(RuneAett).count()).resolves.toBe(3);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables();

      await seedAll();

      await expect(snapshotTables()).resolves.toStrictEqual(before);
    });

    it("repairs drift in links, columns, a class and a symbolic field, keeping every row", async () => {
      const before = await snapshotTables("id");
      const kether = await subjectNamed("sephiroth", "Kether (Crown)");
      const root = await database
        .repository(Chakra)
        .findOneByOrFail({ subject: { name: "Root Chakra (Muladhara)" } });
      const chesed = await database
        .repository(Sefirah)
        .findOneByOrFail({ subject: { name: "Chesed (Mercy)" } });
      const secondAett = await database
        .repository(RuneAett)
        .findOneByOrFail({ name: AETT_NAMES.Second });

      await database
        .repository(Sefirah)
        .update({ subject: { id: kether.id } }, { chakra: root });
      await database
        .repository(Solfeggio)
        .update(
          { id: await idOf("solfeggios", "Sol") },
          { pitch: "X", ratioNumerator: 7 },
        );
      await database
        .repository(Chakra)
        .update({ id: root.id }, { petals: 5, syllable: null });
      await database
        .repository(Rune)
        .update(
          { id: await idOf("runes", "Fehu (Wealth)") },
          { aett: secondAett },
        );
      await database
        .repository(HebrewLetter)
        .update(
          { id: await idOf("hebrew_letters", "Beth") },
          { secondSefirah: chesed },
        );
      await database
        .repository(Subject)
        .update({ name: "Kether (Crown)" }, { emoji: null });
      await seedAll();

      await expect(snapshotTables("id")).resolves.toStrictEqual(before);
      await expect(
        database
          .repository(Sefirah)
          .findOneOrFail({
            relations: { chakra: { subject: true } },
            where: { subject: { id: kether.id } },
          })
          .then(({ chakra }) => chakra.subject.name),
      ).resolves.toBe("Crown Chakra (Sahasrara)");
      await expect(
        database
          .repository(Solfeggio)
          .findOneByOrFail({ subject: { name: "Sol" } }),
      ).resolves.toMatchObject({ pitch: "G", ratioNumerator: 3 });
      await expect(
        database.repository(Chakra).findOneByOrFail({ id: root.id }),
      ).resolves.toMatchObject({ petals: 4, syllable: "Lam" });
      await expect(letterNamed("Beth")).resolves.toMatchObject({
        secondSefirah: { subject: { name: "Binah (Understanding)" } },
      });
      await expect(
        database.repository(Rune).findOneOrFail({
          relations: { aett: true },
          where: { subject: { name: "Fehu (Wealth)" } },
        }),
      ).resolves.toMatchObject({ aett: { name: AETT_NAMES.First } });
      await expect(
        subjectNamed("sephiroth", "Kether (Crown)"),
      ).resolves.toMatchObject({ emoji: "👑" });
    });

    it("repairs a class that governs the wrong kind", async () => {
      const before = await snapshotTables("id");

      await database.dataSource.query(
        `UPDATE "${SCHEMA_NAME}"."hebrew_letter_classes" SET symbol = 'x' WHERE name = 'Simple'`,
      );
      await seedAll();

      await expect(snapshotTables("id")).resolves.toStrictEqual(before);
      await expect(
        database
          .repository(HebrewLetterClass)
          .findOneByOrFail({ name: "Simple" }),
      ).resolves.toMatchObject({ governs: "sign", symbol: null });
    });
  });

  describe("the Sefirot", () => {
    it.each(SEFIROT)(
      "puts %s in world %s with color %s and chakra %s",
      async (name, world, color, chakra) => {
        const sefirah = await database.repository(Sefirah).findOneOrFail({
          relations: {
            chakra: { subject: true },
            color: { subject: true },
            world: { subject: true },
          },
          where: { subject: { name } },
        });

        expect([
          sefirah.world.subject.name,
          sefirah.color.subject.name,
          sefirah.chakra.subject.name,
        ]).toStrictEqual([world, color, chakra]);
      },
    );

    it("keeps the Hebrew and Latin names, emoji and meaning of Kether and Binah", async () => {
      const kether = await database
        .repository(Sefirah)
        .findOneByOrFail({ subject: { name: "Kether (Crown)" } });

      expect(kether).toMatchObject({
        hebrewName: "כתר",
        latinName: "Corona",
      });
      await expect(
        subjectNamed("sephiroth", "Kether (Crown)"),
      ).resolves.toMatchObject({
        emoji: "👑",
        meaning: "Pure Being, the divine spark, unity",
      });

      const binah = await subjectNamed("sephiroth", "Binah (Understanding)");

      expect(binah.emoji).toBe("🕯️");
      expect(binah.emoji).toHaveLength(3);
      expect(binah.meaning).toBe("Form, structure, feminine receptivity");
    });

    it("refuses to delete a chakra, color or world a Sefirah links to", async () => {
      const crown = await database
        .repository(Chakra)
        .findOneByOrFail({ subject: { name: "Crown Chakra (Sahasrara)" } });

      await expect(
        database.repository(Chakra).delete({ id: crown.id }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
    });
  });

  describe("the chakras", () => {
    it.each(CHAKRAS)(
      "gives %s the syllable %s, %s petals, color %s, element %s and tone %s",
      async (name, syllable, petals, color, element, tone) => {
        const chakra = await database.repository(Chakra).findOneOrFail({
          relations: {
            color: { subject: true },
            element: { subject: true },
            solfeggio: { subject: true },
          },
          where: { subject: { name } },
        });

        expect([
          chakra.syllable,
          chakra.petals,
          chakra.color.subject.name,
          chakra.element.subject.name,
          chakra.solfeggio.subject.name,
        ]).toStrictEqual([syllable, petals, color, element, tone]);
      },
    );

    it("keeps the Throat chakra's emoji and meaning", async () => {
      await expect(
        subjectNamed("chakra", "Throat Chakra (Vishuddha)"),
      ).resolves.toMatchObject({ emoji: "🗣️", meaning: "Creativity" });
    });

    it("rejects zero petals", async () => {
      await expect(
        database
          .repository(Chakra)
          .update(
            { id: await idOf("chakras", "Root Chakra (Muladhara)") },
            { petals: 0 },
          ),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
    });
  });

  describe("the Solfeggio tones", () => {
    it.each(SOLFEGGIOS)(
      "gives %s the pitch %s, interval %s, ratio %s/%s, mode %s and function %s",
      async (
        name,
        pitch,
        interval,
        numerator,
        denominator,
        mode,
        tonalFunction,
      ) => {
        const tone = await database
          .repository(Solfeggio)
          .findOneByOrFail({ subject: { name } });

        expect([
          tone.pitch,
          tone.intervalName,
          tone.ratioNumerator,
          tone.ratioDenominator,
          tone.modeName,
          tone.tonalFunction,
        ]).toStrictEqual([
          pitch,
          interval,
          numerator,
          denominator,
          mode,
          tonalFunction,
        ]);
      },
    );

    it("keeps the tone emoji and the interval emoji", async () => {
      await expect(subjectNamed("solfeggio", "Do")).resolves.toMatchObject({
        emoji: "🤛",
      });
      await expect(
        database
          .repository(Solfeggio)
          .findOneByOrFail({ subject: { name: "Do" } }),
      ).resolves.toMatchObject({ intervalEmoji: "🪞" });
      await expect(
        database
          .repository(Solfeggio)
          .findOneByOrFail({ subject: { name: "Ti" } }),
      ).resolves.toMatchObject({ intervalEmoji: "⚡" });
    });

    it("rejects a ratio with a zero part", async () => {
      await expect(
        database
          .repository(Solfeggio)
          .update(
            { id: await idOf("solfeggios", "Re") },
            { ratioDenominator: 0 },
          ),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
    });
  });

  describe("the Hebrew letters", () => {
    it.each(LETTERS)(
      "gives %s path %s, class %s, what it governs (%s) and the path from %s to %s",
      async (name, pathNumber, className, governed, first, second) => {
        const letter = await letterNamed(name);
        const governedName =
          letter.element?.subject.name ??
          letter.planet?.subject.name ??
          letter.sign?.subject.name;

        expect([
          letter.pathNumber,
          letter.letterClass.name,
          governedName,
          letter.firstSefirah.subject.name,
          letter.secondSefirah.subject.name,
        ]).toStrictEqual([pathNumber, className, governed, first, second]);
      },
    );

    it("links a mother letter to an element, a double to a planet and a simple to a sign", async () => {
      const aleph = await letterNamed("Aleph");
      const beth = await letterNamed("Beth");
      const he = await letterNamed("He");

      expect([aleph.governs, aleph.element?.subject.name]).toStrictEqual([
        "element",
        "Air",
      ]);
      expect([aleph.planet, aleph.sign]).toStrictEqual([null, null]);
      expect([beth.governs, beth.planet?.subject.name]).toStrictEqual([
        "planet",
        "Mercury",
      ]);
      expect([beth.element, beth.sign]).toStrictEqual([null, null]);
      expect([he.governs, he.sign?.subject.name]).toStrictEqual([
        "sign",
        "Aries",
      ]);
      expect([he.element, he.planet]).toStrictEqual([null, null]);
    });

    it("numbers the 22 paths 11 to 32 and joins 22 distinct pairs of Sefirot", async () => {
      const letters = await database.repository(HebrewLetter).find({
        relations: { firstSefirah: true, secondSefirah: true },
      });
      const pairs = new Set(
        letters.map(({ firstSefirah, secondSefirah }) =>
          [firstSefirah.id, secondSefirah.id].toSorted().join("|"),
        ),
      );

      expect(
        letters.map(({ pathNumber }) => pathNumber).toSorted((a, b) => a - b),
      ).toStrictEqual(
        Array.from({ length: 22 }, (_unused, index) => index + 11),
      );
      expect(pairs.size).toBe(22);
    });

    it("keeps the glyph as the symbol, with no emoji, and the meaning", async () => {
      await expect(
        subjectNamed("hebrew-letter", "Aleph"),
      ).resolves.toMatchObject({
        emoji: null,
        meaning: "Divine Unity, Oneness, Silent Breath",
        symbol: "א",
      });
      await expect(subjectNamed("hebrew-letter", "Tav")).resolves.toMatchObject(
        { symbol: "ת" },
      );
    });

    it("gives the classes their governed kind and emoji", async () => {
      const classes = await database
        .repository(HebrewLetterClass)
        .find({ order: { name: "ASC" } });

      expect(
        classes.map(({ emoji, governs, name }) => [name, governs, emoji]),
      ).toStrictEqual([
        ["Double", "planet", "🙌"],
        ["Mother", "element", "🤱"],
        ["Simple", "sign", "✏️"],
      ]);
    });
  });

  describe("the class-governance constraints", () => {
    it("rejects a letter whose governs disagrees with its class", async () => {
      const mercury = await idOf("astrology_planets", "Mercury");
      const error = await failureOf(
        `UPDATE "${SCHEMA_NAME}"."hebrew_letters" SET governs = 'planet', element_id = NULL, planet_id = '${mercury}' WHERE path_number = 11`,
      );

      expect(error).toMatchObject({
        driverError: { code: FOREIGN_KEY_VIOLATION_CODE },
      });
    });

    it("rejects a class that changes what it governs while letters use it", async () => {
      const error = await failureOf(
        `UPDATE "${SCHEMA_NAME}"."hebrew_letter_classes" SET governs = 'planet' WHERE name = 'Mother'`,
      );

      expect(error).toMatchObject({
        driverError: { code: FOREIGN_KEY_VIOLATION_CODE },
      });
    });

    it("rejects a class that governs something other than an element, planet or sign", async () => {
      const error = await failureOf(
        `UPDATE "${SCHEMA_NAME}"."hebrew_letter_classes" SET governs = 'house' WHERE name = 'Mother'`,
      );

      expect(error).toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
    });

    it("rejects a letter that lacks the link its class governs", async () => {
      const error = await failureOf(
        `UPDATE "${SCHEMA_NAME}"."hebrew_letters" SET element_id = NULL WHERE path_number = 11`,
      );

      expect(error).toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
    });

    it("rejects a letter that also links something its class does not govern", async () => {
      const mercury = await idOf("astrology_planets", "Mercury");
      const error = await failureOf(
        `UPDATE "${SCHEMA_NAME}"."hebrew_letters" SET planet_id = '${mercury}' WHERE path_number = 11`,
      );

      expect(error).toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
    });

    it("rejects a letter that links the wrong kind instead of the governed one", async () => {
      const aries = await idOf("astrology_signs", "Aries");
      const error = await failureOf(
        `UPDATE "${SCHEMA_NAME}"."hebrew_letters" SET element_id = NULL, sign_id = '${aries}' WHERE path_number = 11`,
      );

      expect(error).toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
    });

    it("rejects a path number outside 11 to 32", async () => {
      await expect(
        database
          .repository(HebrewLetter)
          .update(
            { id: await idOf("hebrew_letters", "Aleph") },
            { pathNumber: 10 },
          ),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
      await expect(
        database
          .repository(HebrewLetter)
          .update(
            { id: await idOf("hebrew_letters", "Aleph") },
            { pathNumber: 33 },
          ),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
    });

    it("rejects a path number another letter has", async () => {
      await expect(
        database
          .repository(HebrewLetter)
          .update(
            { id: await idOf("hebrew_letters", "Aleph") },
            { pathNumber: 12 },
          ),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("rejects a path whose ends are the same Sefirah, and a path another letter has", async () => {
      const aleph = await letterNamed("Aleph");
      const beth = await letterNamed("Beth");

      await expect(
        database
          .repository(HebrewLetter)
          .update({ id: aleph.id }, { secondSefirah: aleph.firstSefirah }),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
      await expect(
        database.repository(HebrewLetter).update(
          { id: aleph.id },
          {
            firstSefirah: beth.firstSefirah,
            secondSefirah: beth.secondSefirah,
          },
        ),
      ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
    });

    it("allows one typed row per subject", async () => {
      const fehu = await idOf("runes", "Fehu (Wealth)");
      const aett = await database.repository(RuneAett).findOneByOrFail({
        name: AETT_NAMES.First,
      });
      const error = await failureOf(
        `INSERT INTO "${SCHEMA_NAME}"."runes" (subject_id, letter, aett_id) SELECT subject_id, 'F', '${aett.id}' FROM "${SCHEMA_NAME}"."runes" WHERE id = '${fehu}'`,
      );

      expect(error).toMatchObject({
        driverError: { code: UNIQUE_VIOLATION_CODE },
      });
    });
  });

  describe("the runes", () => {
    it.each(RUNES)(
      "gives %s the glyph %s, letter %s and the %s aett",
      async (name, glyph, letter, aett) => {
        const rune = await database.repository(Rune).findOneOrFail({
          relations: { aett: true, subject: true },
          where: { subject: { name } },
        });

        expect([
          rune.subject.symbol,
          rune.letter,
          rune.aett.name,
        ]).toStrictEqual([glyph, letter, AETT_NAMES[aett]]);
      },
    );

    it("puts eight runes in each aett", async () => {
      for (const aettName of Object.values(AETT_NAMES)) {
        await expect(
          database.repository(Rune).countBy({ aett: { name: aettName } }),
        ).resolves.toBe(8);
      }
    });

    it("keeps the meaning and the full link, and orders Dagaz 23 before Othala 24", async () => {
      await expect(
        subjectNamed("rune", "Perth (Mystery)"),
      ).resolves.toMatchObject({
        link: "https://labyrinthos.co/blogs/elder-futhark-norse-runes-meanings-list/perthro-rune-meaning-mystery",
        meaning: "mystery, fate, secrets, chance, destiny",
        order: 14,
      });
      await expect(
        subjectNamed("rune", "Dagaz (Breakthrough)"),
      ).resolves.toMatchObject({ order: 23 });
      await expect(
        subjectNamed("rune", "Othala (Heritage)"),
      ).resolves.toMatchObject({ order: 24 });
    });
  });

  describe("typed rows", () => {
    it("deletes a typed row with its subject, and seeding restores it", async () => {
      const mem = await subjectNamed("hebrew-letter", "Mem");

      await database.repository(Subject).delete({ id: mem.id });

      await expect(database.repository(HebrewLetter).count()).resolves.toBe(21);

      await seedAll();

      await expect(database.repository(HebrewLetter).count()).resolves.toBe(22);
      await expect(letterNamed("Mem")).resolves.toMatchObject({
        pathNumber: 23,
      });
    });
  });
});
