import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ElongationSpansModule } from "./elongation-spans.module";
import { ElongationSpansService } from "./elongation-spans.service";

describe(ElongationSpansModule, () => {
  it("provides its service", () => {
    expectModuleProvides(ElongationSpansModule, ElongationSpansService);
  });

  it("exports its service", () => {
    expectModuleExports(ElongationSpansModule, ElongationSpansService);
  });
});
