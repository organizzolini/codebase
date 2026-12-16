import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { CoinagerieInterfaceModule } from "./coinagerie-interface.module";
import { CoinagerieInterfaceService } from "./coinagerie-interface.service";

describe(CoinagerieInterfaceModule, () => {
  it("exports and provides CoinagerieInterfaceService", () => {
    expectModuleExports(CoinagerieInterfaceModule, CoinagerieInterfaceService);
    expectModuleProvides(CoinagerieInterfaceModule, CoinagerieInterfaceService);
  });
});
