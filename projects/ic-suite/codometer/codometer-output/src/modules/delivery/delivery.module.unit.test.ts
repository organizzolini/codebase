import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { DeliveryModule } from "./delivery.module";
import { DeliveryService } from "./delivery.service";
import { JsonModule } from "./modules/json/json.module";
import { MarkdownModule } from "./modules/markdown/markdown.module";

describe(DeliveryModule, () => {
  it("exports and provides DeliveryService", () => {
    expectModuleExports(DeliveryModule, DeliveryService);
    expectModuleProvides(DeliveryModule, DeliveryService);
  });

  it("re-exports its json and markdown children", () => {
    expectModuleExports(DeliveryModule, JsonModule);
    expectModuleExports(DeliveryModule, MarkdownModule);
  });
});
