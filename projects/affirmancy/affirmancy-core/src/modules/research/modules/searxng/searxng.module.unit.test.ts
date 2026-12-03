import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SearxngModule } from "./searxng.module";
import { SearxngService } from "./searxng.service";

describe(SearxngModule, () => {
  it("provides and exports the client", () => {
    expectModuleProvides(SearxngModule, SearxngService);
    expectModuleExports(SearxngModule, SearxngService);
  });
});
