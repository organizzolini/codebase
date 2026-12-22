import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";

import { AspectPhaseEmojiService } from "./aspect-phase-emoji.service";

describe(AspectPhaseEmojiService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AspectPhaseEmojiService, {
      providers: [EphemerisConstantsService],
    });

    expect(instance).toBeInstanceOf(AspectPhaseEmojiService);
  });
});
