import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  ROARINGBITMAP_DOCKERFILE,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  ENUMERRANS_DATABASE_MIGRATIONS,
} from "./data-source.constants";
import { DatabaseModule } from "./database.module";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

describe("enumerrans database", () => {
  let database: DatabaseTestingModule;

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      dockerfile: ROARINGBITMAP_DOCKERFILE,
      entities: [...DATABASE_ENTITIES],
      extensions: ["roaringbitmap"],
      migrations: [...ENUMERRANS_DATABASE_MIGRATIONS],
      project: "enumerrans",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("runs its migrations as the project role on a database whose superuser created roaringbitmap", async () => {
    expect.hasAssertions();

    await expect(
      database.dataSource.query<{ count: number }[]>(
        "select count(*)::int as count from migrations",
      ),
    ).resolves.toStrictEqual([{ count: 1 }]);
    await expect(
      database.dataSource.query<{ search_path: string }[]>("show search_path"),
    ).resolves.toStrictEqual([{ search_path: "enumerrans" }]);
    await expect(
      database.dataSource.query<{ cardinality: number }[]>(
        "select rb_cardinality(rb_build('{1}'))::int as cardinality",
      ),
    ).resolves.toStrictEqual([{ cardinality: 1 }]);
    await expect(
      database.dataSource.query<{ rolsuper: boolean }[]>(
        "SELECT r.rolsuper FROM pg_extension e JOIN pg_roles r ON r.oid = e.extowner WHERE e.extname = 'roaringbitmap'",
      ),
    ).resolves.toStrictEqual([{ rolsuper: true }]);
  });
});
