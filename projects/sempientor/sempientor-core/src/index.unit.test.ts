import { describe, expect, it } from "vitest";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import {
  SempientorCoreModule,
  SempientorCoreService,
  SempientorIngestionModule,
} from "./index";

describe("sempientor-core public API", () => {
  it("wires the core module over the database and ingestion modules", () => {
    const imports: unknown = Reflect.getMetadata(
      "imports",
      SempientorCoreModule,
    );

    expect(imports).toStrictEqual([
      SempientorDatabaseModule,
      SempientorIngestionModule,
    ]);
  });

  it("exports the core service and the ingestion module from the core module", () => {
    const exported: unknown = Reflect.getMetadata(
      "exports",
      SempientorCoreModule,
    );

    expect(exported).toStrictEqual([
      SempientorCoreService,
      SempientorIngestionModule,
    ]);
  });
});
