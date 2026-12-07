import { describe, expect, it } from "vitest";

import { expectNaturalKeys } from "../index";

import { NaturalKeyConforming } from "./fixtures/conforming.entities";
import { NaturalKeyMisnamed } from "./fixtures/misnamed-constraint.entities";
import { NaturalKeyMissing } from "./fixtures/missing-constraint.entities";
import { NaturalKeyPrimary } from "./fixtures/natural-primary-key.entities";
import { NaturalKeyUnknownColumn } from "./fixtures/unknown-column.entities";

describe(expectNaturalKeys, () => {
  it("passes for an entity whose unique constraint is named after its table", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyConforming]);
    }).not.toThrow();
  });

  it("throws naming the entity and the expected constraint when none is declared", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyMissing]);
    }).toThrow(/NaturalKeyMissing.*missing_rows_natural_key/su);
  });

  it("throws naming the entity and the expected constraint when its name is wrong", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyMisnamed]);
    }).toThrow(/NaturalKeyMisnamed.*misnamed_rows_natural_key/su);
  });

  it("throws naming the entity and the column that is not a property", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyUnknownColumn]);
    }).toThrow(/NaturalKeyUnknownColumn.*absent/su);
  });

  it("passes for an entity with a natural primary key, which needs no natural key", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyPrimary]);
    }).not.toThrow();
  });

  it("lists every violation in one error", () => {
    expect(() => {
      expectNaturalKeys([
        NaturalKeyMissing,
        NaturalKeyMisnamed,
        NaturalKeyUnknownColumn,
      ]);
    }).toThrow(
      /NaturalKeyMissing[\s\S]*NaturalKeyMisnamed[\s\S]*NaturalKeyUnknownColumn/u,
    );
  });
});
