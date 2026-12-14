import { describe, expect, it } from "vitest";

import { EnumeruntDatabaseModule } from "@codebase/enumerunt-db";

import { EnumeruntApiModule } from "./enumerunt-api.module";
import { CatalogModule } from "./modules/catalog/catalog.module";
import { CorsModule } from "./modules/cors/cors.module";
import { LevelsModule } from "./modules/levels/levels.module";
import { NumberModule } from "./modules/number/number.module";
import { NumbersModule } from "./modules/numbers/numbers.module";

describe(EnumeruntApiModule, () => {
  it("serves the catalog, levels, numbers and number over its database", () => {
    const imports = Reflect.getMetadata(
      "imports",
      EnumeruntApiModule,
    ) as unknown[];

    expect(imports).toStrictEqual(
      expect.arrayContaining([
        EnumeruntDatabaseModule,
        CatalogModule,
        CorsModule,
        LevelsModule,
        NumberModule,
        NumbersModule,
      ]),
    );
  });
});
