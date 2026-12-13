import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MarkdownBadgeModule } from "./markdown-badge.module";
import { MarkdownBadgeService } from "./markdown-badge.service";

describe(MarkdownBadgeModule, () => {
  it("exports and provides MarkdownBadgeService", () => {
    expectModuleExports(MarkdownBadgeModule, MarkdownBadgeService);
    expectModuleProvides(MarkdownBadgeModule, MarkdownBadgeService);
  });
});
