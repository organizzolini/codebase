import { afterAll, beforeAll, describe, expect, it } from "vitest";
import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { undoMigrations } from "../../../testing/undo-migrations";
import {
  DATABASE_ENTITIES,
  LEXICO_DATABASE_MIGRATIONS,
} from "../database/data-source.constants";
import { WiktionaryPage } from "../dictionary/modules/wiktionary-page/wiktionary-page.entities";

import { LibrarySource } from "./modules/library-source/library-source.entities";
import { LibraryText } from "./modules/library-text/library-text.entities";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { DataSource, EntityTarget, ObjectLiteral } from "typeorm";

// 🔐 Private Constants

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

const PAGE = { category: "Latin lemmas", href: "/wiki/amor", html: "<p>" };

const SOURCE = { content: "arma virumque", source: "perseus" };

const TEXT = { author: "vergil", content: "arma virumque", source: "perseus" };

// 🧪 Tests

describe("ingestion tables", { timeout: 60_000 }, () => {
  let container: StartedPostgresContainer;
  let owner: DataSource;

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
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await owner.destroy();
    await container.stop();
  });

  it.each<[string, EntityTarget<ObjectLiteral>, object, object]>([
    [
      "wiktionary_pages",
      WiktionaryPage,
      { ...PAGE, word: "amor" },
      { ...PAGE, word: "Amor" },
    ],
    [
      "library_sources",
      LibrarySource,
      { ...SOURCE, path: "vergil/aeneid.xml" },
      { ...SOURCE, path: "Vergil/aeneid.xml" },
    ],
    [
      "library_texts",
      LibraryText,
      { ...TEXT, path: "aeneid" },
      { ...TEXT, path: "Aeneid" },
    ],
  ])(
    "tells keys apart by case in %s, and refuses a second row with one",
    async (table, entity, row, capitalized) => {
      const repository = owner.getRepository(entity);
      // Copies: `insert` writes the new id back onto what it is given.
      await repository.insert([{ ...row }, { ...capitalized }]);

      await expect(repository.count()).resolves.toBe(2);
      await expect(repository.insert({ ...row })).rejects.toThrow(
        `${table}_natural_key`,
      );
    },
  );

  it("drops the tables on revert, and creates them again", async () => {
    const exist = async (): Promise<unknown> =>
      owner.query(
        `SELECT to_regclass('lexico.wiktionary_pages') IS NOT NULL AS pages,
                to_regclass('lexico.library_sources') IS NOT NULL AS sources,
                to_regclass('lexico.library_texts') IS NOT NULL AS texts`,
      );

    // The unique constraints', dropped indexes', library copies' and sort key's migrations are newer.
    await undoMigrations(container, owner, 5);

    await expect(exist()).resolves.toStrictEqual([
      { pages: false, sources: false, texts: false },
    ]);

    await owner.runMigrations({ transaction: "each" });

    await expect(exist()).resolves.toStrictEqual([
      { pages: true, sources: true, texts: true },
    ]);
  });
});
