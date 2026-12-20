import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createLiteratureMapper } from "../../../../../../../testing/mappers";
import { LiteratureMappingService } from "../../../literature-mapping/literature-mapping.service";
import { LiteratureRelationsLoader } from "../../../literature-relations/literature-relations.loader";

import { TextsNavigationService } from "./texts-navigation.service";

describe(TextsNavigationService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TextsNavigationService, {
      mocks: [LiteratureMappingService, LiteratureRelationsLoader],
      providers: [GraphqlServerService],
    });

    expect(instance).toBeInstanceOf(TextsNavigationService);
  });

  it("maps loaded ancestors and nullable sibling texts", async () => {
    expect.hasAssertions();

    const root = Object.assign(new Text(), { id: "root", title: "Aeneid" });
    const next = Object.assign(new Text(), { id: "book-2", title: "Book II" });
    const ancestorsLoad = vi
      .fn<LiteratureRelationsLoader["ancestorsByText"]["load"]>()
      .mockResolvedValue([root]);
    const siblingsLoad = vi
      .fn<LiteratureRelationsLoader["siblingsByText"]["load"]>()
      .mockResolvedValue({ next, previous: null });

    const service = new TextsNavigationService(
      createMock<LiteratureRelationsLoader>({
        ancestorsByText: createMock<
          LiteratureRelationsLoader["ancestorsByText"]
        >({ load: ancestorsLoad }),
        siblingsByText: createMock<LiteratureRelationsLoader["siblingsByText"]>(
          { load: siblingsLoad },
        ),
      }),
      createLiteratureMapper(),
      new GraphqlServerService(),
    );

    await expect(service.findAncestors("book-1")).resolves.toMatchObject([
      { id: "root", title: "Aeneid" },
    ]);
    await expect(service.findNextText("book-1")).resolves.toMatchObject({
      id: "book-2",
      title: "Book II",
    });
    await expect(service.findPreviousText("book-1")).resolves.toBeNull();
  });
});
