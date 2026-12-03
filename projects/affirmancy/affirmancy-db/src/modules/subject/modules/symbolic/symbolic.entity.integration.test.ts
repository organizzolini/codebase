import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../../../testing/affirmancy-database.fixture";
import {
  EMOJI_CHECK_NAME,
  SLUG_CHECK_NAME,
  SYMBOL_CHECK_NAME,
} from "../../../database/database.constants";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const SCHEMA_NAME = "affirmancy";

const CHECK_VIOLATION_CODE = "23514";

/** A concrete subject table that adds no column of its own. */
const SUBJECT_TABLE_NAME = "astrology_nodes";

/** A concrete lookup table, whose emoji and symbol are optional. */
const LOOKUP_TABLE_NAME = "aspect_classes";

/** A grammatical axis table with a slug but no emoji. */
const AXIS_TABLE_NAME = "grammatical_moods";

const VARIATION_SELECTOR_SIXTEEN = 0xfe_0f;
const VARIATION_SELECTOR_FIFTEEN = 0xfe_0e;
const ZERO_WIDTH_JOINER = 0x20_0d;
const COMBINING_KEYCAP = 0x20_e3;
const ARIES = 0x26_48;
const SUN = 0x26_09;
const ALCHEMICAL_AIR = 0x1_f7_01;
const PLAYING_CARD_ACE_OF_SPADES = 0x1_f0_a1;
const RUNE_FEHU = 0x16_a0;
const HEBREW_ALEF = 0x5_d0;
const ROMAN_NUMERAL_ONE = 0x21_60;
const GRINNING_FACE = 0x1_f6_00;
const FIRE = 0x1_f5_25;
const THUMBS_UP = 0x1_f4_4d;
const MEDIUM_SKIN_TONE = 0x1_f3_fd;
const WAVING_FLAG = 0x1_f3_f3;
const RAINBOW = 0x1_f3_08;
const HAND_WITH_FINGERS_SPLAYED = 0x1_f5_90;
const RING = 0x1_f4_8d;
const REGIONAL_INDICATOR_U = 0x1_f1_fa;
const REGIONAL_INDICATOR_S = 0x1_f1_f8;
const DIGIT_ONE = 0x31;
const TAB = 0x09;
const SPACE = 0x20;

let database: DatabaseTestingModule;
let insertedCount = 0;

/** What Postgres reports when a check constraint refuses a row. */
function checkViolation(constraintName: string): {
  driverError: { code: string; constraint: string };
} {
  return {
    driverError: { code: CHECK_VIOLATION_CODE, constraint: constraintName },
  };
}

/** Builds a string from code points, so no invisible character hides in the source. */
function glyph(...codePoints: number[]): string {
  return String.fromCodePoint(...codePoints);
}

/** Inserts one row into `tableName`, with a name, slug and rank no other row has. */
async function insertRow(
  tableName: string,
  columns: Readonly<Record<string, null | number | string>>,
): Promise<void> {
  insertedCount += 1;

  const values: Record<string, null | number | string> = {
    name: `Row ${insertedCount}`,
    slug: `row-${insertedCount}`,
    ...columns,
  };

  if (tableName === SUBJECT_TABLE_NAME) {
    values["rank"] ??= insertedCount;
    values["emoji"] ??= glyph(FIRE, insertedCount + 0x1_f3_00);
  }

  if (tableName === AXIS_TABLE_NAME) {
    values["note"] ??= "A note for the model.";
  }

  const columnNames = Object.keys(values);
  const placeholders = columnNames.map((_name, index) => `$${index + 1}`);

  await database.dataSource.query(
    `INSERT INTO "${SCHEMA_NAME}"."${tableName}" (${columnNames.map((name) => `"${name}"`).join(", ")})
      VALUES (${placeholders.join(", ")})`,
    Object.values(values),
  );
}

describe("slug, emoji and symbol checks", () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async (): Promise<void> => {
    for (const tableName of [
      SUBJECT_TABLE_NAME,
      LOOKUP_TABLE_NAME,
      AXIS_TABLE_NAME,
    ]) {
      await database.dataSource.query(
        `DELETE FROM "${SCHEMA_NAME}"."${tableName}"`,
      );
    }
  });

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it("puts the slug check on every table with a slug, the emoji check on every table with an emoji, and the symbol check on every table with a symbol", async () => {
    const expectations = [
      { checkName: SLUG_CHECK_NAME, columnName: "slug" },
      { checkName: EMOJI_CHECK_NAME, columnName: "emoji" },
      { checkName: SYMBOL_CHECK_NAME, columnName: "symbol" },
    ];

    for (const { checkName, columnName } of expectations) {
      const missing: { table_name: string }[] = await database.dataSource.query(
        `SELECT columns.table_name FROM information_schema.columns AS columns
            WHERE columns.table_schema = $1 AND columns.column_name = $2
              AND NOT EXISTS (
                SELECT 1 FROM information_schema.table_constraints AS constraints
                 WHERE constraints.table_schema = columns.table_schema
                   AND constraints.table_name = columns.table_name
                   AND constraints.constraint_name = $3)
            ORDER BY columns.table_name`,
        [SCHEMA_NAME, columnName, checkName],
      );

      expect(
        missing.map(({ table_name: tableName }) => tableName),
      ).toStrictEqual([]);
    }
  });

  describe.each([SUBJECT_TABLE_NAME, LOOKUP_TABLE_NAME, AXIS_TABLE_NAME])(
    "the slug of %s",
    (tableName) => {
      it.each(["the-fool", "a1", "7-of-cups", "x"])(
        "accepts %j",
        async (slug) => {
          await expect(insertRow(tableName, { slug })).resolves.toBeUndefined();
        },
        AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
      );

      it.each([
        "The-Fool",
        "the_fool",
        "-fool",
        "fool-",
        "the--fool",
        "the fool",
        "",
        "café",
      ])(
        "rejects %j",
        async (slug) => {
          await expect(insertRow(tableName, { slug })).rejects.toMatchObject(
            checkViolation(SLUG_CHECK_NAME),
          );
        },
        AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
      );
    },
  );

  describe.each([SUBJECT_TABLE_NAME, LOOKUP_TABLE_NAME])(
    "the emoji of %s",
    (tableName) => {
      it.each([
        ["a variation selector", glyph(ARIES, VARIATION_SELECTOR_SIXTEEN)],
        ["a pictograph", glyph(FIRE)],
        [
          "a rainbow flag joined by a zero-width joiner",
          glyph(
            WAVING_FLAG,
            VARIATION_SELECTOR_SIXTEEN,
            ZERO_WIDTH_JOINER,
            RAINBOW,
          ),
        ],
        ["a skin tone modifier", glyph(THUMBS_UP, MEDIUM_SKIN_TONE)],
        [
          "a keycap",
          glyph(DIGIT_ONE, VARIATION_SELECTOR_SIXTEEN, COMBINING_KEYCAP),
        ],
        [
          "a flag of two regional indicators",
          glyph(REGIONAL_INDICATOR_U, REGIONAL_INDICATOR_S),
        ],
        [
          "a sign followed by a keycap",
          glyph(
            ARIES,
            VARIATION_SELECTOR_SIXTEEN,
            DIGIT_ONE,
            VARIATION_SELECTOR_SIXTEEN,
            COMBINING_KEYCAP,
          ),
        ],
        [
          "a hand followed by a ring",
          glyph(HAND_WITH_FINGERS_SPLAYED, VARIATION_SELECTOR_SIXTEEN, RING),
        ],
      ])(
        "accepts %s",
        async (_description, emoji) => {
          await expect(
            insertRow(tableName, { emoji }),
          ).resolves.toBeUndefined();
        },
        AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
      );

      it.each([
        ["a letter", "a"],
        ["a space", glyph(SPACE)],
        ["two letters", "ab"],
        ["an empty string", ""],
        ["a bare digit", glyph(DIGIT_ONE)],
        ["a number sign", "#"],
        ["an emoji followed by a letter", `${glyph(GRINNING_FACE)}a`],
        ["an emoji followed by a space", glyph(GRINNING_FACE, SPACE)],
        ["an alchemical symbol", glyph(ALCHEMICAL_AIR)],
        ["a lone variation selector", glyph(VARIATION_SELECTOR_SIXTEEN)],
        ["a trailing zero-width joiner", glyph(FIRE, ZERO_WIDTH_JOINER)],
        ["a Hebrew letter", glyph(HEBREW_ALEF)],
      ])(
        "rejects %s",
        async (_description, emoji) => {
          await expect(insertRow(tableName, { emoji })).rejects.toMatchObject(
            checkViolation(EMOJI_CHECK_NAME),
          );
        },
        AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
      );
    },
  );

  it("accepts a lookup without an emoji", async () => {
    await expect(
      insertRow(LOOKUP_TABLE_NAME, { emoji: null }),
    ).resolves.toBeUndefined();
  });

  describe.each([SUBJECT_TABLE_NAME, LOOKUP_TABLE_NAME])(
    "the symbol of %s",
    (tableName) => {
      it.each([
        [
          "a zodiac sign asked for as text",
          glyph(ARIES, VARIATION_SELECTOR_FIFTEEN),
        ],
        ["a planet", glyph(SUN)],
        ["an alchemical symbol", glyph(ALCHEMICAL_AIR)],
        ["a playing card", glyph(PLAYING_CARD_ACE_OF_SPADES)],
        ["a rune", glyph(RUNE_FEHU)],
        ["a Hebrew letter", glyph(HEBREW_ALEF)],
        ["a Roman numeral", glyph(ROMAN_NUMERAL_ONE, ROMAN_NUMERAL_ONE)],
        ["a letter and a digit", "N2"],
        ["a sign", "+"],
      ])(
        "accepts %s",
        async (_description, symbol) => {
          await expect(
            insertRow(tableName, { symbol }),
          ).resolves.toBeUndefined();
        },
        AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
      );

      it.each([
        ["a sign shown as an emoji", glyph(ARIES, VARIATION_SELECTOR_SIXTEEN)],
        ["a grinning face", glyph(GRINNING_FACE)],
        ["a fire", glyph(FIRE)],
        ["an empty string", ""],
        ["a space", glyph(SPACE)],
        ["a letter and a space", "a b"],
        ["a trailing tab", `x${glyph(TAB)}`],
      ])(
        "rejects %s",
        async (_description, symbol) => {
          await expect(insertRow(tableName, { symbol })).rejects.toMatchObject(
            checkViolation(SYMBOL_CHECK_NAME),
          );
        },
        AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
      );
    },
  );

  it("accepts a row without a symbol", async () => {
    await expect(
      insertRow(SUBJECT_TABLE_NAME, { symbol: null }),
    ).resolves.toBeUndefined();
  });
});
