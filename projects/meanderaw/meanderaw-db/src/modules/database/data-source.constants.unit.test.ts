import { getMetadataArgsStorage } from "typeorm";
import { describe, expect, it } from "vitest";

import { expectNaturalKeys } from "@codebase/persistence/testing";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { Characteristic } from "./modules/characteristic/characteristic.entities";
import { Meander } from "./modules/meander/meander.entities";

/** The two entities with a surrogate id; every other one has a natural primary key. */
const SURROGATE_ID_ENTITIES = new Set<unknown>([Characteristic, Meander]);

describe("dATABASE_ENTITIES", () => {
  it("gives every entity with a surrogate id a natural key", () => {
    expect(() => {
      expectNaturalKeys(DATABASE_ENTITIES);
    }).not.toThrow();
  });

  it("exempts only entities whose primary key is made of their own columns, with no generated id", () => {
    const exempt = DATABASE_ENTITIES.filter(
      (entity) => !SURROGATE_ID_ENTITIES.has(entity),
    );
    const withGeneratedKey = exempt
      .filter((entity) =>
        getMetadataArgsStorage().columns.some(
          (column) =>
            column.target === entity && column.options.generated !== undefined,
        ),
      )
      .map((entity) => entity.name);

    expect(exempt).toHaveLength(DATABASE_ENTITIES.length - 2);
    expect(withGeneratedKey).toStrictEqual([]);
  });
});
