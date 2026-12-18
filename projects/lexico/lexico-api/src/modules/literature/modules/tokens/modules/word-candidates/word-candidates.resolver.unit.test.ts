import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { WordCandidateType } from "./word-candidate.entities";
import { WordCandidatesArguments } from "./word-candidates-arguments.entities";
import { WordCandidatesResolver } from "./word-candidates.resolver";
import { WordCandidatesService } from "./word-candidates.service";

describe(WordCandidatesResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WordCandidatesResolver, {
      mocks: [WordCandidatesService],
    });

    expect(instance).toBeInstanceOf(WordCandidatesResolver);
  });

  it("returns the candidates the service lists for a token", async () => {
    expect.hasAssertions();

    const candidate = new WordCandidateType();
    const mockService = createMock<WordCandidatesService>({
      findCandidatesForToken: vi
        .fn<WordCandidatesService["findCandidatesForToken"]>()
        .mockResolvedValue([candidate]),
    });

    const resolver = new WordCandidatesResolver(mockService);

    await expect(
      resolver.wordCandidates(
        Object.assign(new WordCandidatesArguments(), { tokenId: "token-1" }),
      ),
    ).resolves.toStrictEqual([candidate]);
    expect(mockService.findCandidatesForToken).toHaveBeenCalledWith("token-1");
  });
});
