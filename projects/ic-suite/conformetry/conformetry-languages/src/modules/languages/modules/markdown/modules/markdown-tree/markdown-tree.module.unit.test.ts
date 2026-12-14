import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MarkdownNodesModule } from "../markdown-nodes/markdown-nodes.module";

import { MarkdownTreeModule } from "./markdown-tree.module";
import { MarkdownTreeService } from "./markdown-tree.service";

describe(MarkdownTreeModule, () => {
  it("exports and provides MarkdownTreeService", () => {
    expectModuleExports(MarkdownTreeModule, MarkdownTreeService);
    expectModuleProvides(MarkdownTreeModule, MarkdownTreeService);
  });

  it("imports the modules it composes", () => {
    expectModuleImports(MarkdownTreeModule, MarkdownNodesModule);
  });
});
