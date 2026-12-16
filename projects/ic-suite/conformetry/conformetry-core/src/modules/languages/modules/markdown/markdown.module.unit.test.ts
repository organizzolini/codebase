import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MarkdownModule } from "./markdown.module";
import { MarkdownService } from "./markdown.service";
import { MarkdownNodesModule } from "./modules/markdown-nodes/markdown-nodes.module";
import { MarkdownTreeModule } from "./modules/markdown-tree/markdown-tree.module";

describe(MarkdownModule, () => {
  it("exports and provides MarkdownService", () => {
    expectModuleExports(MarkdownModule, MarkdownService);
    expectModuleProvides(MarkdownModule, MarkdownService);
  });

  it("imports the modules it composes", () => {
    expectModuleImports(
      MarkdownModule,
      MarkdownNodesModule,
      MarkdownTreeModule,
    );
  });
});
