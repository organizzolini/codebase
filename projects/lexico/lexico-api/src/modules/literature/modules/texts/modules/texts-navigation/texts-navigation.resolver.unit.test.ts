import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TextType } from "../text-queries/text-queries.entities";

import { TextsNavigationResolver } from "./texts-navigation.resolver";
import { TextsNavigationService } from "./texts-navigation.service";

describe(TextsNavigationResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TextsNavigationResolver, {
      mocks: [TextsNavigationService],
    });

    expect(instance).toBeInstanceOf(TextsNavigationResolver);
  });

  it("delegates ancestors, nextText, and previousText to the navigation service", async () => {
    expect.hasAssertions();

    const ancestor = Object.assign(new TextType(), { id: "root" });
    const next = Object.assign(new TextType(), { id: "book-2" });
    const current = Object.assign(new TextType(), { id: "book-1" });
    const service = createMock<TextsNavigationService>({
      findAncestors: vi
        .fn<TextsNavigationService["findAncestors"]>()
        .mockResolvedValue([ancestor]),
      findNextText: vi
        .fn<TextsNavigationService["findNextText"]>()
        .mockResolvedValue(next),
      findPreviousText: vi
        .fn<TextsNavigationService["findPreviousText"]>()
        .mockResolvedValue(null),
    });

    const resolver = new TextsNavigationResolver(service);

    await expect(resolver.ancestors(current)).resolves.toStrictEqual([
      ancestor,
    ]);
    await expect(resolver.nextText(current)).resolves.toBe(next);
    await expect(resolver.previousText(current)).resolves.toBeNull();
  });
});
