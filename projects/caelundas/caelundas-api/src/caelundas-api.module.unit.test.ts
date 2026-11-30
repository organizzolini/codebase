import { MODULE_METADATA } from "@nestjs/common/constants";
import { describe, expect, it } from "vitest";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { CaelundasApiModule } from "./caelundas-api.module";
import { EventsModule } from "./modules/events/events.module";

describe("caelundas api module suite", () => {
  it("instantiates CaelundasApiModule", () => {
    expect.hasAssertions();

    const module = new CaelundasApiModule();

    expect(module).toBeDefined();
  });

  it("connects to the Caelundas Postgres through CaelundasDatabaseModule", () => {
    expect.hasAssertions();

    const imports: unknown = Reflect.getMetadata(
      MODULE_METADATA.IMPORTS,
      CaelundasApiModule,
    );

    expect(imports).toContain(CaelundasDatabaseModule);
  });

  it("serves the events, facets and dataset queries", () => {
    expect.hasAssertions();

    const imports: unknown = Reflect.getMetadata(
      MODULE_METADATA.IMPORTS,
      CaelundasApiModule,
    );

    expect(imports).toContain(EventsModule);
  });
});
