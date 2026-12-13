import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MarkdownGroupsModule } from "./markdown-groups.module";
import { MarkdownGroupsService } from "./markdown-groups.service";

describe(MarkdownGroupsModule, () => {
  it("exports and provides MarkdownGroupsService", () => {
    expectModuleExports(MarkdownGroupsModule, MarkdownGroupsService);
    expectModuleProvides(MarkdownGroupsModule, MarkdownGroupsService);
  });
});
