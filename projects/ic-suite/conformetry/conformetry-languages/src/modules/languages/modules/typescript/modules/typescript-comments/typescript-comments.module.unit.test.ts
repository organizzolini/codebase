import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { TypescriptCommentsModule } from "./typescript-comments.module";
import { TypescriptCommentsService } from "./typescript-comments.service";

describe(TypescriptCommentsModule, () => {
  it("exports and provides TypescriptCommentsService", () => {
    expectModuleExports(TypescriptCommentsModule, TypescriptCommentsService);
    expectModuleProvides(TypescriptCommentsModule, TypescriptCommentsService);
  });
});
