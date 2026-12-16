import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MarkdownNodesModule } from "./markdown-nodes.module";
import { MarkdownNodesService } from "./markdown-nodes.service";

describe(MarkdownNodesModule, () => {
  it("exports and provides MarkdownNodesService", () => {
    expectModuleExports(MarkdownNodesModule, MarkdownNodesService);
    expectModuleProvides(MarkdownNodesModule, MarkdownNodesService);
  });
});
