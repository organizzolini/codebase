import "reflect-metadata";
import { describe, expect, it } from "vitest";

import { EnumeruntCliModule } from "./enumerunt-cli.module";
import { IngestModule } from "./modules/ingest/ingest.module";

describe(EnumeruntCliModule, () => {
  it("imports the ingest module", () => {
    expect(Reflect.getMetadata("imports", EnumeruntCliModule)).toContain(
      IngestModule,
    );
  });
});
