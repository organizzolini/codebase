import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { AspectPhaseEmojiModule } from "./aspect-phase-emoji.module";
import { AspectPhaseEmojiService } from "./aspect-phase-emoji.service";

describe(AspectPhaseEmojiModule, () => {
  it("provides its service", () => {
    expectModuleProvides(AspectPhaseEmojiModule, AspectPhaseEmojiService);
  });

  it("exports its service", () => {
    expectModuleExports(AspectPhaseEmojiModule, AspectPhaseEmojiService);
  });
});
