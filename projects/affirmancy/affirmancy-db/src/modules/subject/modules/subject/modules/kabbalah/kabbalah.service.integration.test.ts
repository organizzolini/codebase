import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  CHECK_VIOLATION_CODE,
  findSubjectNamed,
  FOREIGN_KEY_VIOLATION_CODE,
  RESTRICT_VIOLATION_CODE,
  rowIdNamed,
  SCHEMA_NAME,
  seedServices,
  snapshotTables,
  startAffirmancyDatabase,
  UNIQUE_VIOLATION_CODE,
} from "../../../../../../../testing/affirmancy-database.fixture";
import { AstrologyService } from "../astrology/astrology.service";
import { Chakra } from "../body/modules/chakra/chakra.entities";
import { ChakraService } from "../body/modules/chakra/chakra.service";
import { ElementService } from "../element/element.service";
import { SolfeggioService } from "../music/modules/solfeggio/solfeggio.service";

import { KabbalahService } from "./kabbalah.service";
import { HebrewLetterClass } from "./modules/hebrew-letter-class/hebrew-letter-class.entities";
import { HebrewLetter } from "./modules/hebrew-letter/hebrew-letter.entities";
import { KabbalahWorldService } from "./modules/kabbalah-world/kabbalah-world.service";
import { Sefirah } from "./modules/sefirah/sefirah.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const TABLE_NAMES = ["hebrew_letter_classes", "hebrew_letters", "sefirahs"];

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

let database: DatabaseTestingModule;

/** Runs one statement on the schema's tables and returns the error it raised. */
async function failureOf(statement: string): Promise<unknown> {
  return database.dataSource.query(statement).then(
    () => "no error",
    (error: unknown) => error,
  );
}

/** Reads a Hebrew letter with every link, by the name of its subject. */
async function letterNamed(name: string): Promise<HebrewLetter> {
  return database.repository(HebrewLetter).findOneOrFail({
    relations: {
      element: true,
      firstSefirah: true,
      letterClass: true,
      planet: true,
      secondSefirah: true,
      sign: true,
    },
    where: { name },
  });
}

/** Runs every seed as the CLI does, in dependency order. */
async function seedAll(): Promise<void> {
  await seedServices(database, [
    KabbalahWorldService,
    ElementService,
    AstrologyService,
    SolfeggioService,
    ChakraService,
    KabbalahService,
  ]);
}

describe(KabbalahService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [
        AstrologyService,
        ChakraService,
        ElementService,
        KabbalahService,
        KabbalahWorldService,
        SolfeggioService,
      ],
    });
    await seedAll();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  describe("seeding", () => {
    it("holds every subject and lookup", async () => {
      await expect(database.repository(Sefirah).count()).resolves.toBe(10);
      await expect(database.repository(HebrewLetter).count()).resolves.toBe(22);
      await expect(
        database.repository(HebrewLetterClass).count(),
      ).resolves.toBe(3);
    });

    it("seeds twice and leaves every row identical", async () => {
      const before = await snapshotTables(database, TABLE_NAMES);

      await seedAll();

      await expect(
        snapshotTables(database, TABLE_NAMES),
      ).resolves.toStrictEqual(before);
    });

    it("repairs drift in links, columns, a class and a symbolic field, keeping every row", async () => {
      const before = await snapshotTables(database, TABLE_NAMES, "id");
      const kether = await findSubjectNamed(
        database,
        "sefirah",
        "Kether (Crown)",
      );
      const root = await database
        .repository(Chakra)
        .findOneByOrFail({ name: "Root Chakra (Muladhara)" });
      const chesed = await database
        .repository(Sefirah)
        .findOneByOrFail({ name: "Chesed (Mercy)" });

      await database
        .repository(Sefirah)
        .update({ id: kether.id }, { chakra: root });
      await database
        .repository(HebrewLetter)
        .update(
          { id: await rowIdNamed(database, "hebrew_letters", "Beth") },
          { secondSefirah: chesed },
        );
      await database
        .repository(Sefirah)
        .update({ name: "Kether (Crown)" }, { emoji: "🔱" });
      await seedAll();

      await expect(
        snapshotTables(database, TABLE_NAMES, "id"),
      ).resolves.toStrictEqual(before);
      await expect(
        database
          .repository(Sefirah)
          .findOneOrFail({
            relations: { chakra: true },
            where: { id: kether.id },
          })
          .then(({ chakra }) => chakra.name),
      ).resolves.toBe("Crown Chakra (Sahasrara)");
      await expect(letterNamed("Beth")).resolves.toMatchObject({
        secondSefirah: { name: "Binah (Understanding)" },
      });
      await expect(
        findSubjectNamed(database, "sefirah", "Kether (Crown)"),
      ).resolves.toMatchObject({
        emoji: "👑",
      });
    });

    it("repairs a class that governs the wrong kind", async () => {
      const before = await snapshotTables(database, TABLE_NAMES, "id");

      await database.dataSource.query(
        `UPDATE "${SCHEMA_NAME}"."hebrew_letter_classes" SET symbol = 'x' WHERE name = 'Simple'`,
      );
      await seedAll();

      await expect(
        snapshotTables(database, TABLE_NAMES, "id"),
      ).resolves.toStrictEqual(before);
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
            chakra: true,
            color: true,
            world: true,
          },
          where: { name },
        });

        expect([
          sefirah.world.name,
          sefirah.color.name,
          sefirah.chakra.name,
        ]).toStrictEqual([world, color, chakra]);
      },
    );

    it("keeps the Hebrew and Latin names, emoji and note of Kether and Binah", async () => {
      const kether = await database
        .repository(Sefirah)
        .findOneByOrFail({ name: "Kether (Crown)" });

      expect(kether).toMatchObject({
        hebrewName: "כתר",
        latinName: "Corona",
      });
      await expect(
        findSubjectNamed(database, "sefirah", "Kether (Crown)"),
      ).resolves.toMatchObject({
        emoji: "👑",
        note: "Kether stands for pure being, the divine spark and unity.",
      });

      const binah = await findSubjectNamed(
        database,
        "sefirah",
        "Binah (Understanding)",
      );

      expect(binah.emoji).toBe("🕯️");
      expect(binah.emoji).toHaveLength(3);
      expect(binah.note).toBe(
        "Binah stands for form, structure and feminine receptivity.",
      );
    });

    it("refuses to delete a chakra, color or world a Sefirah links to", async () => {
      const crown = await database
        .repository(Chakra)
        .findOneByOrFail({ name: "Crown Chakra (Sahasrara)" });

      await expect(
        database.repository(Chakra).delete({ id: crown.id }),
      ).rejects.toMatchObject({
        driverError: { code: RESTRICT_VIOLATION_CODE },
      });
    });
  });

  describe("the Hebrew letters", () => {
    it.each(LETTERS)(
      "gives %s path %s, class %s, what it governs (%s) and the path from %s to %s",
      async (name, pathNumber, className, governed, first, second) => {
        const letter = await letterNamed(name);
        const governedName =
          letter.element?.name ?? letter.planet?.name ?? letter.sign?.name;

        expect([
          letter.pathNumber,
          letter.letterClass.name,
          governedName,
          letter.firstSefirah.name,
          letter.secondSefirah.name,
        ]).toStrictEqual([pathNumber, className, governed, first, second]);
      },
    );

    it("links a mother letter to an element, a double to a planet and a simple to a sign", async () => {
      const aleph = await letterNamed("Aleph");
      const beth = await letterNamed("Beth");
      const he = await letterNamed("He");

      expect([aleph.governs, aleph.element?.name]).toStrictEqual([
        "element",
        "Air",
      ]);
      expect([aleph.planet, aleph.sign]).toStrictEqual([null, null]);
      expect([beth.governs, beth.planet?.name]).toStrictEqual([
        "planet",
        "Mercury",
      ]);
      expect([beth.element, beth.sign]).toStrictEqual([null, null]);
      expect([he.governs, he.sign?.name]).toStrictEqual(["sign", "Aries"]);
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

    it("keeps the glyph as the symbol, with its own emoji and the note", async () => {
      await expect(
        findSubjectNamed(database, "hebrew-letter", "Aleph"),
      ).resolves.toMatchObject({
        emoji: "🐂",
        note: "Aleph stands for divine unity, oneness and silent breath.",
        symbol: "א",
      });
      await expect(
        findSubjectNamed(database, "hebrew-letter", "Tav"),
      ).resolves.toMatchObject({
        symbol: "ת",
      });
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
      const mercury = await rowIdNamed(
        database,
        "astrology_planets",
        "Mercury",
      );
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
      const mercury = await rowIdNamed(
        database,
        "astrology_planets",
        "Mercury",
      );
      const error = await failureOf(
        `UPDATE "${SCHEMA_NAME}"."hebrew_letters" SET planet_id = '${mercury}' WHERE path_number = 11`,
      );

      expect(error).toMatchObject({
        driverError: { code: CHECK_VIOLATION_CODE },
      });
    });

    it("rejects a letter that links the wrong kind instead of the governed one", async () => {
      const aries = await rowIdNamed(database, "astrology_signs", "Aries");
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
            { id: await rowIdNamed(database, "hebrew_letters", "Aleph") },
            { pathNumber: 10 },
          ),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
      await expect(
        database
          .repository(HebrewLetter)
          .update(
            { id: await rowIdNamed(database, "hebrew_letters", "Aleph") },
            { pathNumber: 33 },
          ),
      ).rejects.toMatchObject({ driverError: { code: CHECK_VIOLATION_CODE } });
    });

    it("rejects a path number another letter has", async () => {
      await expect(
        database
          .repository(HebrewLetter)
          .update(
            { id: await rowIdNamed(database, "hebrew_letters", "Aleph") },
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
  });

  describe("rows", () => {
    it("deletes a row, and seeding restores it", async () => {
      const mem = await findSubjectNamed(database, "hebrew-letter", "Mem");

      await database.repository(HebrewLetter).delete({ id: mem.id });

      await expect(database.repository(HebrewLetter).count()).resolves.toBe(21);

      await seedAll();

      await expect(database.repository(HebrewLetter).count()).resolves.toBe(22);
      await expect(letterNamed("Mem")).resolves.toMatchObject({
        pathNumber: 23,
      });
    });
  });
});
