import { describe, expect, it } from "vitest";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { SempientorCoreModule, SempientorCoreService } from "./index";

describe("sempientor-core public API", () => {
  it("wires the core module over the sempientor database module", () => {
    const imports: unknown = Reflect.getMetadata(
      "imports",
      SempientorCoreModule,
    );

    expect(imports).toStrictEqual([SempientorDatabaseModule]);
  });

  it("exports the core service from the core module", () => {
    const exported: unknown = Reflect.getMetadata(
      "exports",
      SempientorCoreModule,
    );

    expect(exported).toStrictEqual([SempientorCoreService]);
  });
});
