import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { LoadFrequenciesModule } from "./load-frequencies.module";
import { LoadFrequenciesService } from "./load-frequencies.service";

describe(LoadFrequenciesModule, () => {
  it("exports the service", () => {
    expectModuleExports(LoadFrequenciesModule, LoadFrequenciesService);
  });
});
