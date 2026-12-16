import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CoinagerieInterfaceService } from "./coinagerie-interface.service";

describe(CoinagerieInterfaceService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CoinagerieInterfaceService);

    expect(instance).toBeInstanceOf(CoinagerieInterfaceService);
  });
});
