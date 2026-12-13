import { describe, expect, it } from "vitest";

import { expectNaturalKeys } from "../index";

import { NaturalKeyConformingIndex } from "./fixtures/conforming-index.entities";
import { NaturalKeyConforming } from "./fixtures/conforming.entities";
import { NaturalKeyFunctionColumns } from "./fixtures/function-columns.entities";
import { NaturalKeySingleTableChild } from "./fixtures/inheritance/single-table-child.entities";
import { NaturalKeyKeylessParent } from "./fixtures/inheritance/single-table-keyless-parent.entities";
import { NaturalKeySingleTableParent } from "./fixtures/inheritance/single-table-parent.entities";
import { NaturalKeySubclass } from "./fixtures/inheritance/subclass.entities";
import { NaturalKeyEmptyColumns } from "./fixtures/invalid/empty-columns.entities";
import { NaturalKeyIndexUnknownColumn } from "./fixtures/invalid/index-unknown-column.entities";
import { NaturalKeyMisnamed } from "./fixtures/invalid/misnamed-constraint.entities";
import { NaturalKeyMissing } from "./fixtures/invalid/missing-constraint.entities";
import { NaturalKeyUnknownColumn } from "./fixtures/invalid/unknown-column.entities";
import { NaturalKeyPrimary } from "./fixtures/natural-primary-key.entities";
import { NaturalKeyRow } from "./fixtures/unnamed.entities";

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
    }).toThrow(
      /NaturalKeyMisnamed.*misnamed_rows_natural_key; found misnamed_rows_key/su,
    );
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

  it("passes for a unique index named after its table", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyConformingIndex]);
    }).not.toThrow();
  });

  it("throws naming the entity and the column a unique index lacks", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyIndexUnknownColumn]);
    }).toThrow(/NaturalKeyIndexUnknownColumn.*absent/su);
  });

  it("throws naming the entity when its natural key covers no columns", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyEmptyColumns]);
    }).toThrow(
      /NaturalKeyEmptyColumns natural key empty_columns_rows_natural_key names no columns/u,
    );
  });

  it("passes for a natural key whose columns are a function, checked by name only", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyFunctionColumns]);
    }).not.toThrow();
  });

  it("passes for a subclass whose natural key covers a column its base declares", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeySubclass]);
    }).not.toThrow();
  });

  it("treats a single-table-inheritance child as part of its parent's table", () => {
    expect(() => {
      expectNaturalKeys([
        NaturalKeySingleTableParent,
        NaturalKeySingleTableChild,
      ]);
    }).not.toThrow();
  });

  it("still fails a single-table-inheritance parent that declares no key", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyKeylessParent]);
    }).toThrow(
      /NaturalKeyKeylessParent.*keyless_single_table_rows_natural_key/su,
    );
  });

  it("names an unnamed entity's table by the naming strategy", () => {
    expect(() => {
      expectNaturalKeys([NaturalKeyRow]);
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
