import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { NaturalOrderModule } from "./natural-order.module";
import { NaturalOrderService } from "./natural-order.service";

describe(NaturalOrderModule, () => {
  it("provides its service", () => {
    expectModuleProvides(NaturalOrderModule, NaturalOrderService);
  });

  it("exports its service", () => {
    expectModuleExports(NaturalOrderModule, NaturalOrderService);
  });
});
