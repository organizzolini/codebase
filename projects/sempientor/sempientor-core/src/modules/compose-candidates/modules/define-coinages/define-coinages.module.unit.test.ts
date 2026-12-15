import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ModelModule } from "../../../model/model.module";
import { BlockMeaningModule } from "../block-meaning/block-meaning.module";
import { RecordCoinagesModule } from "../record-coinages/record-coinages.module";

import { DefineCoinagesModule } from "./define-coinages.module";
import { DefineCoinagesService } from "./define-coinages.service";

describe(DefineCoinagesModule, () => {
  it("imports its dependencies and exports the service", () => {
    expectModuleImports(
      DefineCoinagesModule,
      ModelModule,
      RecordCoinagesModule,
      BlockMeaningModule,
    );
    expectModuleExports(DefineCoinagesModule, DefineCoinagesService);
  });
});
