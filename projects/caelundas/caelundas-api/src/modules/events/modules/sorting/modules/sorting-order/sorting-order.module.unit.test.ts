import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SortingOrderModule } from "./sorting-order.module";
import { SortingOrderService } from "./sorting-order.service";

describe(SortingOrderModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SortingOrderModule, SortingOrderService);
  });

  it("exports its service", () => {
    expectModuleExports(SortingOrderModule, SortingOrderService);
  });
});
