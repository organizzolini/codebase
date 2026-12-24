import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { HclSyntaxService } from "../../../../../syntax/modules/hcl-syntax/hcl-syntax.service";
import { ScriptSyntaxService } from "../../../../../syntax/modules/script-syntax/script-syntax.service";
import { SyntaxService } from "../../../../../syntax/syntax.service";

import { NamesService } from "./names.service";

const PROVIDERS = [HclSyntaxService, ScriptSyntaxService, SyntaxService];

describe(NamesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NamesService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(NamesService);
  });

  it("names a folder after itself", async () => {
    const { instance } = await buildTestingModule(NamesService, {
      providers: PROVIDERS,
    });

    expect(
      instance.name({
        folder: "skills/review",
        match: undefined,
        path: "skills/review",
        tree: undefined,
        type: {
          from: "folder",
          prefix: undefined,
          selectors: [],
          trimSuffix: undefined,
        },
      }),
    ).toBe("review");
  });
});
