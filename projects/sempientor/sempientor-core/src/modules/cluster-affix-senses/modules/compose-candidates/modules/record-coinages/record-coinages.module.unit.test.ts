import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { RecordCoinagesModule } from "./record-coinages.module";
import { RecordCoinagesService } from "./record-coinages.service";

describe(RecordCoinagesModule, () => {
  it("exports the service", () => {
    expectModuleExports(RecordCoinagesModule, RecordCoinagesService);
  });
});
