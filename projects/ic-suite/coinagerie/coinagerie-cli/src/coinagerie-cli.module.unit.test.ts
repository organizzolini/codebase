import { describe, expect, it } from "vitest";

import { bootModule } from "@codebase/testing/nestjs";

import { CoinagerieCliModule } from "./coinagerie-cli.module";

describe("coinagerie-cli module", () => {
  it("boots the root module", async () => {
    const moduleReference = await bootModule(CoinagerieCliModule);

    expect(moduleReference.get(CoinagerieCliModule)).toBeInstanceOf(
      CoinagerieCliModule,
    );
  });
});
