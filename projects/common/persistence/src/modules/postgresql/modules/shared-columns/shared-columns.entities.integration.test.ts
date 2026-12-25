import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "../../../../../testing/database-testing/database-testing.utilities";
import { RankedSymbolRow } from "../../../../../testing/fixtures/ranked/ranked-symbol-row.entities";
import { ShortNoteRow } from "../../../../../testing/fixtures/ranked/short-note-row.entities";

import {
  EMOJI_CHECK_NAME,
  SLUG_CHECK_NAME,
  SYMBOL_CHECK_NAME,
} from "./shared-columns.constants";

import type { DatabaseTestingModule } from "../../../../../testing/database-testing/database-testing.types";

// 🧪 Tests

const CHECK_VIOLATION_CODE = "23514";
const NOT_NULL_VIOLATION_CODE = "23502";
const UNIQUE_VIOLATION_CODE = "23505";
const VALUE_TOO_LONG_CODE = "22001";
const FOUR_LEAF_CLOVER = "\u{1F340}";
const VARIATION_SELECTOR_SIXTEEN = "️";
const WHITE_SPACE_SYMBOL = "a b";

const SCHEMA_NAME = "shared_columns";

let database: DatabaseTestingModule;
let insertedCount = 0;

/** Inserts a ranked symbol row, with a name, slug, rank and emoji no other row has, unless `values` states them. */
async function insertRankedSymbolRow(
  values: Readonly<Record<string, null | number | string>> = {},
): Promise<void> {
  insertedCount += 1;

  await database.dataSource
    .createQueryBuilder()
    .insert()
    .into(RankedSymbolRow)
    .values({
      emoji: FOUR_LEAF_CLOVER,
      name: `Row ${insertedCount}`,
      rank: insertedCount,
      slug: `row-${insertedCount}`,
      ...values,
    })
    .execute();
}

/** Inserts a short note row, with a name and slug no other row has, unless `values` states them. */
async function insertShortNoteRow(
  values: Readonly<Record<string, null | string>> = {},
): Promise<void> {
  insertedCount += 1;

  await database.dataSource
    .createQueryBuilder()
    .insert()
    .into(ShortNoteRow)
    .values({
      name: `Row ${insertedCount}`,
      note: "A note.",
      slug: `row-${insertedCount}`,
      ...values,
    })
    .execute();
}

/** What Postgres reports when it refuses a row for `code`. */
function refusal(code: string): { driverError: { code: string } } {
  return { driverError: { code } };
}

describe("shared columns", () => {
  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      entities: [RankedSymbolRow, ShortNoteRow],
      migrations: [],
      project: "shared_columns",
    });

    await database.dataSource.synchronize();
  }, 120_000);

  afterAll(async () => {
    await database.close();
  });

  describe("columns", () => {
    it("declares each column with its type, length and nullability", async () => {
      const columns: {
        character_maximum_length: null | number;
        column_name: string;
        data_type: string;
        is_nullable: string;
        table_name: string;
      }[] = await database.dataSource.query(
        `SELECT table_name, column_name, data_type, character_maximum_length, is_nullable
           FROM information_schema.columns
          WHERE table_schema = $1
            AND table_name IN ('ranked_symbol_rows', 'short_note_rows')
            AND column_name IN ('emoji', 'name', 'note', 'rank', 'slug', 'symbol')
          ORDER BY table_name, column_name`,
        [SCHEMA_NAME],
      );

      expect(
        columns.map((column) => [
          column.table_name,
          column.column_name,
          column.data_type,
          column.character_maximum_length,
          column.is_nullable,
        ]),
      ).toStrictEqual([
        ["ranked_symbol_rows", "emoji", "character varying", 32, "NO"],
        ["ranked_symbol_rows", "name", "character varying", 128, "NO"],
        ["ranked_symbol_rows", "note", "text", null, "YES"],
        ["ranked_symbol_rows", "rank", "bigint", null, "NO"],
        ["ranked_symbol_rows", "slug", "character varying", 128, "NO"],
        ["ranked_symbol_rows", "symbol", "character varying", 32, "YES"],
        ["short_note_rows", "emoji", "character varying", 32, "YES"],
        ["short_note_rows", "name", "character varying", 16, "NO"],
        ["short_note_rows", "note", "text", null, "NO"],
        ["short_note_rows", "slug", "character varying", 16, "NO"],
      ]);
    });

    it("names the three checks on every table that has the column", async () => {
      const checks: { constraint_name: string; table_name: string }[] =
        await database.dataSource.query(
          `SELECT table_name, constraint_name
             FROM information_schema.table_constraints
            WHERE table_schema = $1 AND constraint_type = 'CHECK'
              AND constraint_name IN ($2, $3, $4)
            ORDER BY table_name, constraint_name`,
          [SCHEMA_NAME, EMOJI_CHECK_NAME, SLUG_CHECK_NAME, SYMBOL_CHECK_NAME],
        );

      expect(
        checks.map((check) => [check.table_name, check.constraint_name]),
      ).toStrictEqual([
        ["ranked_symbol_rows", EMOJI_CHECK_NAME],
        ["ranked_symbol_rows", SLUG_CHECK_NAME],
        ["ranked_symbol_rows", SYMBOL_CHECK_NAME],
        ["short_note_rows", EMOJI_CHECK_NAME],
        ["short_note_rows", SLUG_CHECK_NAME],
      ]);
    });
  });

  describe("name and slug", () => {
    it("refuses a repeated name and a repeated slug", async () => {
      await insertRankedSymbolRow({ name: "Spring", slug: "spring" });

      await expect(
        insertRankedSymbolRow({ name: "Spring" }),
      ).rejects.toMatchObject(refusal(UNIQUE_VIOLATION_CODE));
      await expect(
        insertRankedSymbolRow({ slug: "spring" }),
      ).rejects.toMatchObject(refusal(UNIQUE_VIOLATION_CODE));
    });

    it.each(["Upper", "two--hyphens", "-leading", "trailing-", "with space"])(
      "refuses the slug %j",
      async (slug) => {
        await expect(insertRankedSymbolRow({ slug })).rejects.toMatchObject({
          driverError: {
            code: CHECK_VIOLATION_CODE,
            constraint: SLUG_CHECK_NAME,
          },
        });
      },
    );

    it("lets an entity leave the slug unconstrained, for a key of its own", async () => {
      expect.hasAssertions();

      await insertShortNoteRow({ slug: "autumn" });

      await expect(
        insertShortNoteRow({ slug: "autumn" }),
      ).resolves.toBeUndefined();
    });

    it("refuses a name longer than the configured length", async () => {
      await expect(
        insertShortNoteRow({ name: "x".repeat(17) }),
      ).rejects.toMatchObject(refusal(VALUE_TOO_LONG_CODE));
    });
  });

  describe("emoji", () => {
    it("refuses a missing emoji when the emoji is required and a letter in any case", async () => {
      await expect(
        insertRankedSymbolRow({ emoji: null }),
      ).rejects.toMatchObject(refusal(NOT_NULL_VIOLATION_CODE));
      await expect(insertRankedSymbolRow({ emoji: "A" })).rejects.toMatchObject(
        {
          driverError: {
            code: CHECK_VIOLATION_CODE,
            constraint: EMOJI_CHECK_NAME,
          },
        },
      );
    });

    it("accepts an emoji with a variation selector", async () => {
      await expect(
        insertRankedSymbolRow({
          emoji: `❤${VARIATION_SELECTOR_SIXTEEN}`,
        }),
      ).resolves.toBeUndefined();
    });

    it("accepts no emoji when the emoji is optional, and still checks one that is given", async () => {
      await expect(
        insertShortNoteRow({ emoji: null }),
      ).resolves.toBeUndefined();
      await expect(insertShortNoteRow({ emoji: "A" })).rejects.toMatchObject({
        driverError: {
          code: CHECK_VIOLATION_CODE,
          constraint: EMOJI_CHECK_NAME,
        },
      });
    });
  });

  describe("symbol", () => {
    it("accepts a text symbol and no symbol, and refuses white space", async () => {
      await expect(
        insertRankedSymbolRow({ symbol: "☽" }),
      ).resolves.toBeUndefined();
      await expect(
        insertRankedSymbolRow({ symbol: null }),
      ).resolves.toBeUndefined();
      await expect(
        insertRankedSymbolRow({ symbol: WHITE_SPACE_SYMBOL }),
      ).rejects.toMatchObject({
        driverError: {
          code: CHECK_VIOLATION_CODE,
          constraint: SYMBOL_CHECK_NAME,
        },
      });
    });
  });

  describe("note", () => {
    it("accepts no note when the note is optional and refuses one when it is required", async () => {
      await expect(
        insertRankedSymbolRow({ note: null }),
      ).resolves.toBeUndefined();
      await expect(insertShortNoteRow({ note: null })).rejects.toMatchObject(
        refusal(NOT_NULL_VIOLATION_CODE),
      );
    });
  });

  describe("rank", () => {
    it("reads the rank back as a number", async () => {
      await insertRankedSymbolRow({ name: "Ranked", rank: 7, slug: "ranked" });

      const row = await database
        .repository<RankedSymbolRow>(RankedSymbolRow)
        .findOneByOrFail({ slug: "ranked" });

      expect(row.rank).toBe(7);
    });
  });
});
