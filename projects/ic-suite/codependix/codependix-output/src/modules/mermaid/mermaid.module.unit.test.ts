import { describe, expect, it } from "vitest";

import { bootModule } from "@codebase/testing/nestjs";

import { MermaidModule } from "./mermaid.module";
import { MermaidService } from "./mermaid.service";

describe(MermaidModule, () => {
  it("compiles the module and resolves its providers", async () => {
    const module = await bootModule(MermaidModule);

    expect(module.get(MermaidService)).toBeInstanceOf(MermaidService);
  });
});
