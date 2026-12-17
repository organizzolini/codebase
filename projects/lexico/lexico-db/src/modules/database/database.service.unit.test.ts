import { BaseEntity } from "typeorm";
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

  it("leaves Inflection out: it extends TypeORM's BaseEntity, not the persistence chain", () => {
    expect(Object.getPrototypeOf(Inflection)).toBe(BaseEntity);
  });
});
