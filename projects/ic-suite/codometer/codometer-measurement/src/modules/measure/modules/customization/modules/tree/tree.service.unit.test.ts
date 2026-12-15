import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TreeService } from "./tree.service";

const files = [
  "README.md",
  "package.json",
  "src/index.ts",
  "src/modules/alpha/alpha.service.ts",
  "src/modules/alpha/alpha.types.ts",
  "src/modules/alpha/modules/beta/beta.service.ts",
  "src/modules/database/migrations/1-migration.ts",
  "src/modules/database/migrations/2-migration.ts",
  "src/modules/database/migrations/3-migration.ts",
];

const tenEntryFiles = [
  ...Array.from({ length: 9 }, (_, index) => `root-${index}.md`),
  ...Array.from({ length: 9 }, (_, index) => `src/source-${index}.ts`),
  ...Array.from({ length: 10 }, (_, index) => `src/modules/module-${index}.ts`),
];

describe(TreeService, () => {
  let service: TreeService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(TreeService);

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TreeService);

    expect(instance).toBeInstanceOf(TreeService);
  });

  describe("measureBreadth", () => {
    it("counts files and folders alike, naming the root as a dot", () => {
      expect(
        service.measureBreadth({
          exclude: [],
          exempt: [],
          exemptHolding: [],
          files,
          maximum: 2,
        }),
      ).toStrictEqual([
        { directory: ".", measured: 3 },
        { directory: "src/modules/alpha", measured: 3 },
        { directory: "src/modules/database/migrations", measured: 3 },
      ]);
    });

    it("exempts an excluded directory and its descendants", () => {
      expect(
        service.measureBreadth({
          exclude: ["**/migrations", "src/modules/alpha"],
          exempt: [],
          exemptHolding: [],
          files,
          maximum: 2,
        }),
      ).toStrictEqual([{ directory: ".", measured: 3 }]);
    });

    it("exempts a root-anchored folder but still judges one of the same name nested deeper", () => {
      const configurationFiles = [
        ...Array.from({ length: 3 }, (_, index) => `configuration/${index}.ts`),
        ...Array.from(
          { length: 3 },
          (_, index) => `src/modules/configuration/${index}.ts`,
        ),
      ];

      expect(
        service.measureBreadth({
          exclude: ["configuration"],
          exempt: [],
          exemptHolding: [],
          files: configurationFiles,
          maximum: 2,
        }),
      ).toStrictEqual([
        { directory: "src/modules/configuration", measured: 3 },
      ]);
    });

    it("exempts a root named by a dot but still judges its descendants", () => {
      expect(
        service.measureBreadth({
          exclude: [],
          exempt: ["."],
          exemptHolding: [],
          files: tenEntryFiles,
          maximum: 9,
        }),
      ).toStrictEqual([
        { directory: "src", measured: 10 },
        { directory: "src/modules", measured: 10 },
      ]);
    });

    it("exempts a named folder's own entries but not its descendants'", () => {
      expect(
        service.measureBreadth({
          exclude: [],
          exempt: ["src"],
          exemptHolding: [],
          files: tenEntryFiles,
          maximum: 9,
        }),
      ).toStrictEqual([
        { directory: ".", measured: 10 },
        { directory: "src/modules", measured: 10 },
      ]);
    });

    describe("exemptHolding", () => {
      const resolverFiles = [
        ...Array.from({ length: 4 }, (_, index) => `holder/file-${index}.ts`),
        "holder/graph.resolver.ts",
        ...Array.from({ length: 5 }, (_, index) => `plain/file-${index}.ts`),
        ...Array.from(
          { length: 5 },
          (_, index) => `holder/inner/file-${index}.ts`,
        ),
      ];
      const breadth = (exemptHolding: string[]): unknown =>
        service.measureBreadth({
          exclude: [],
          exempt: [],
          exemptHolding,
          files: resolverFiles,
          maximum: 4,
        });

      it("does not judge a directory holding a matching file", () => {
        expect(breadth(["*.resolver.ts"])).not.toContainEqual(
          expect.objectContaining({ directory: "holder" }),
        );
      });

      it("still judges a sibling holding no matching file", () => {
        expect(breadth(["*.resolver.ts"])).toContainEqual({
          directory: "plain",
          measured: 5,
        });
      });

      it("still judges a subdirectory of a holding directory", () => {
        expect(breadth(["*.resolver.ts"])).toContainEqual({
          directory: "holder/inner",
          measured: 5,
        });
      });

      it("judges the holding directory when nothing is exempt", () => {
        expect(breadth([])).toContainEqual({
          directory: "holder",
          measured: 6,
        });
      });

      it("ignores exemptHolding when measuring depth", () => {
        expect(
          service.measureDepth({
            exclude: [],
            exempt: [],
            exemptHolding: ["*.resolver.ts"],
            files: resolverFiles,
            maximum: 0,
          }),
        ).toStrictEqual(
          service.measureDepth({
            exclude: [],
            exempt: [],
            exemptHolding: [],
            files: resolverFiles,
            maximum: 0,
          }),
        );
      });
    });

    it("reports nothing for a tree within its ceiling", () => {
      expect(
        service.measureBreadth({
          exclude: [],
          exempt: [],
          exemptHolding: [],
          files,
          maximum: 3,
        }),
      ).toStrictEqual([]);
    });
  });

  describe("measureDepth", () => {
    it("reports each shallowest breach once, measured by its deepest folder", () => {
      expect(
        service.measureDepth({
          exclude: [],
          exempt: [],
          exemptHolding: [],
          files,
          maximum: 2,
        }),
      ).toStrictEqual([
        { directory: "src/modules/alpha", measured: 5 },
        { directory: "src/modules/database", measured: 4 },
      ]);
    });

    it("measures without the folders an exclusion exempts", () => {
      expect(
        service.measureDepth({
          exclude: ["**/migrations", "**/alpha/modules"],
          exempt: [],
          exemptHolding: [],
          files,
          maximum: 2,
        }),
      ).toStrictEqual([
        { directory: "src/modules/alpha", measured: 3 },
        { directory: "src/modules/database", measured: 3 },
      ]);
    });

    it("ignores exempt, since depth is where a folder sits", () => {
      expect(
        service.measureDepth({
          exclude: [],
          exempt: ["src/modules/alpha", "."],
          exemptHolding: [],
          files,
          maximum: 2,
        }),
      ).toStrictEqual(
        service.measureDepth({
          exclude: [],
          exempt: [],
          exemptHolding: [],
          files,
          maximum: 2,
        }),
      );
    });

    it("judges the root's own files at depth zero", () => {
      expect(
        service.measureDepth({
          exclude: [],
          exempt: [],
          exemptHolding: [],
          files: ["README.md"],
          maximum: 0,
        }),
      ).toStrictEqual([]);
    });
  });
});
