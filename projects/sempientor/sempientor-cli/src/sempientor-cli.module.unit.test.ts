import { ConfigModule } from "@nestjs/config";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SempientorCoreModule } from "@codebase/sempientor-core";
import { SempientorDatabaseModule } from "@codebase/sempientor-db";

describe("sempientor-cli module", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it("imports the database, core and ingest modules", async () => {
    const { SempientorCliModule } = await import("./sempientor-cli.module");
    const { IngestModule } = await import("./modules/ingest/ingest.module");
    const imports: unknown = Reflect.getMetadata(
      "imports",
      SempientorCliModule,
    );

    expect(imports).toStrictEqual(
      expect.arrayContaining([
        SempientorDatabaseModule,
        SempientorCoreModule,
        IngestModule,
      ]),
    );
  });

  it("validates the environment with the environment schema", async () => {
    const forRootSpy = vi.spyOn(ConfigModule, "forRoot");

    await import("./sempientor-cli.module");

    const options = forRootSpy.mock.calls[0]?.[0];

    expect(options?.validate?.({})).toMatchObject({
      SEMPIENTOR_POSTGRES_SCHEMA: "sempientor",
    });
  });
});
