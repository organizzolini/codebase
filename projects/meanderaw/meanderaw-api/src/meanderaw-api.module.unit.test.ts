import { MODULE_METADATA } from "@nestjs/common/constants";
import { describe, expect, it } from "vitest";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeanderawApiModule } from "./meanderaw-api.module";
import { CharacteristicsModule } from "./modules/characteristics/characteristics.module";
import { MeandersModule } from "./modules/meanders/meanders.module";

describe("meanderaw api module suite", () => {
  it("instantiates MeanderawApiModule", () => {
    expect.hasAssertions();

    const module = new MeanderawApiModule();

    expect(module).toBeDefined();
  });

  it("connects to the Meanderaw Postgres through MeanderawDatabaseModule", () => {
    expect.hasAssertions();

    const imports: unknown = Reflect.getMetadata(
      MODULE_METADATA.IMPORTS,
      MeanderawApiModule,
    );

    expect(imports).toContain(MeanderawDatabaseModule);
  });

  it("serves the characteristic catalog", () => {
    expect.hasAssertions();

    const imports: unknown = Reflect.getMetadata(
      MODULE_METADATA.IMPORTS,
      MeanderawApiModule,
    );

    expect(imports).toContain(CharacteristicsModule);
  });

  it("serves the meanders", () => {
    expect.hasAssertions();

    const imports: unknown = Reflect.getMetadata(
      MODULE_METADATA.IMPORTS,
      MeanderawApiModule,
    );

    expect(imports).toContain(MeandersModule);
  });
});
