import "reflect-metadata";
import { CommandFactory } from "nest-commander";
import { describe, expect, it } from "vitest";

import { describeCommandMain } from "@codebase/testing/nestjs";

import { EnumerransCliModule } from "./enumerrans-cli.module";
import { IngestModule } from "./modules/ingest/ingest.module";

describeCommandMain({
  commandFactory: CommandFactory,
  importMain: async () => import("./enumerrans-cli.main"),
  rootModuleName: EnumerransCliModule.name,
});

describe(EnumerransCliModule, () => {
  it("imports the ingest module", () => {
    expect(Reflect.getMetadata("imports", EnumerransCliModule)).toContain(
      IngestModule,
    );
  });
});
