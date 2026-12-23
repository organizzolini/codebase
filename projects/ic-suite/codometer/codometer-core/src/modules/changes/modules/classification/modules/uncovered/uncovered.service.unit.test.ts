import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ContentsService } from "../contents/contents.service";
import { OwnershipService } from "../ownership/ownership.service";

import { UncoveredService } from "./uncovered.service";

const MOCKS = { mocks: [ContentsService], providers: [OwnershipService] };

describe(UncoveredService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(UncoveredService, MOCKS);

    expect(instance).toBeInstanceOf(UncoveredService);
  });

  it("leaves a file uncovered unless every path it has is ignored", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(UncoveredService, MOCKS);
    const snapshot = { directory: "nowhere", paths: [] };

    expect(
      instance.find({
        changes: {
          after: snapshot,
          before: snapshot,
          files: [
            { after: "a.md", before: "b.md", edits: 0 },
            { after: "c.md", before: "c.ts", edits: 0 },
            { after: undefined, before: "d.md", edits: 1 },
          ],
          root: ".",
        },
        configuration: {
          ignore: ["*.md"],
          projects: { configuration: "c.ts", marker: "**/project.json" },
          types: [],
        },
        emitted: [],
        readable: { after: [], before: [] },
        unreadable: new Set(),
      }),
    ).toStrictEqual(["c.md"]);
  });
});
