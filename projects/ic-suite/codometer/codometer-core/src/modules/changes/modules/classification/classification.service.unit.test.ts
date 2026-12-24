import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ItemsService } from "../items/items.service";

import { ClassificationService } from "./classification.service";
import { ContentsService } from "./modules/contents/contents.service";
import { DecisionsService } from "./modules/decisions/decisions.service";
import { LinesService } from "./modules/lines/lines.service";
import { OwnershipService } from "./modules/ownership/ownership.service";
import { PairingService } from "./modules/pairing/pairing.service";
import { UnlistedService } from "./modules/unlisted/unlisted.service";

import type { ClassifyArguments } from "./classification.types";

describe(ClassificationService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ClassificationService, {
      mocks: [ContentsService, ItemsService],
      providers: [
        UnlistedService,
        DecisionsService,
        LinesService,
        OwnershipService,
        PairingService,
      ],
    });

    expect(instance).toBeInstanceOf(ClassificationService);
  });

  it("finds nothing in a branch that changed nothing", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ClassificationService, {
      mocks: [ContentsService, ItemsService],
      providers: [
        UnlistedService,
        DecisionsService,
        LinesService,
        OwnershipService,
        PairingService,
      ],
    });
    const search = { failures: [], items: [], unreadTypes: [] };

    const snapshot = { directory: "nowhere", paths: [] };
    const nothing: ClassifyArguments = {
      after: search,
      before: search,
      branch: {
        after: snapshot,
        before: snapshot,
        files: [],
        renames: new Map(),
        root: ".",
      },
      settings: {
        ignore: [],
        projects: { configuration: "c.ts", marker: "**/project.json" },
        types: [],
      },
    };

    expect(instance.classify(nothing)).toStrictEqual({
      failures: [],
      items: [],
      unlisted: [],
      unreadTypes: [],
    });
  });
});
