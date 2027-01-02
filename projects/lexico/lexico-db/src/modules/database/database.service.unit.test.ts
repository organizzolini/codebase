import { getMetadataArgsStorage } from "typeorm";
import { describe, expect, it } from "vitest";

import { expectNaturalKeys } from "@codebase/persistence/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { Inflection } from "../dictionary/modules/inflection/inflection.entities";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DatabaseService } from "./database.service";

describe(DatabaseService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DatabaseService);

    expect(instance).toBeInstanceOf(DatabaseService);
  });

  it("gives every entity with a surrogate id a natural key, the forms subclasses sharing their parent's", () => {
    expect(() => {
      expectNaturalKeys(DATABASE_ENTITIES);
    }).not.toThrow();
  });

  it("keys every table by a unique constraint, never a unique index, Inflection outside the persistence chain included", () => {
    const storage = getMetadataArgsStorage();
    const registered = new Set<unknown>(DATABASE_ENTITIES);
    const tables = storage.tables.filter(
      ({ target, type }) => type === "regular" && registered.has(target),
    );
    const keys = new Set(storage.uniques.map(({ name }) => name));

    expect(tables).toHaveLength(18);
    expect(
      tables
        .filter(({ name }) => !keys.has(`${name ?? ""}_natural_key`))
        .map(({ name }) => name),
    ).toStrictEqual([]);
    expect(
      storage.uniques.find(({ target }) => target === Inflection)?.columns,
    ).toStrictEqual(["lexeme"]);
  });
});
