import {
  InvalidConfigurationError,
  InvalidLimitValueError,
} from "@codometer/interface";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ConfigurationResolverService } from "./configuration-resolver.service";

// What a file's contents become once every default is applied. The facade's
// own suite drives this through `loadConfiguration`, which reads a real file
// first; these reach the resolver directly, so a default that moved is a
// failure here rather than a puzzle about which layer changed.
describe(ConfigurationResolverService, () => {
  let service: ConfigurationResolverService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ConfigurationResolverService);

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ConfigurationResolverService);

    expect(instance).toBeInstanceOf(ConfigurationResolverService);
  });

  it("refuses a configuration that names no format", () => {
    expect(() => service.parseConfiguration({})).toThrow(
      InvalidConfigurationError,
    );
  });

  it("keeps a validated configuration's own fields", () => {
    expect(service.parseConfiguration({ format: "json" })).toStrictEqual({
      format: "json",
    });
  });

  it("prepends the built-in codebase input and the built-in exclusions", () => {
    const resolved = service.resolveConfiguration({ format: "markdown" });

    expect(resolved.inputs.map((input) => input.name)).toStrictEqual([
      "codebase",
    ]);
    expect(resolved.exclude).toContain("**/node_modules/**");
    expect(resolved.python.command).toBe("python3");
  });

  it("reads a limit written with a decimal unit as a number of bytes", () => {
    const resolved = service.resolveConfiguration({
      format: "markdown",
      limits: [{ metric: "codebase.size", value: "8 KB" }],
    });

    expect(resolved.limits).toStrictEqual([
      {
        label: undefined,
        metric: "codebase.size",
        severity: "fail",
        value: 8000,
      },
    ]);
  });

  it("gives a tree selector that names no exclusions an empty list", () => {
    const resolved = service.resolveConfiguration({
      custom: [{ label: "Directory Breadth", tree: { maximumBreadth: 12 } }],
      format: "markdown",
    });

    expect(resolved.custom[0]?.tree).toStrictEqual({
      exclude: [],
      exempt: [],
      maximumBreadth: 12,
      maximumDepth: undefined,
    });
  });

  it("keeps the directories a tree selector exempts", () => {
    const resolved = service.resolveConfiguration({
      custom: [
        {
          label: "Directory Breadth",
          tree: { exempt: ["."], maximumBreadth: 12 },
        },
      ],
      format: "markdown",
    });

    expect(resolved.custom[0]?.tree?.exempt).toStrictEqual(["."]);
  });

  it("accepts exempt beside maximumBreadth and refuses a non-string entry", () => {
    const parse = (exempt: unknown[]): unknown =>
      service.parseConfiguration({
        custom: [
          {
            label: "Directory Breadth",
            tree: { exempt, maximumBreadth: 12 },
          },
        ],
        format: "json",
      });

    expect(() => parse(["."])).not.toThrow();
    expect(() => parse([1])).toThrow(InvalidConfigurationError);
  });

  it("accepts a statistic whose only selector is a tree", () => {
    expect(() =>
      service.parseConfiguration({
        custom: [
          {
            label: "Directory Depth",
            tree: { exclude: ["**/migrations"], maximumDepth: 6 },
          },
        ],
        format: "json",
      }),
    ).not.toThrow();
  });

  it("refuses a tree selector naming both ceilings", () => {
    expect(() =>
      service.parseConfiguration({
        custom: [
          {
            label: "Directory Shape",
            tree: { maximumBreadth: 12, maximumDepth: 6 },
          },
        ],
        format: "json",
      }),
    ).toThrow(InvalidConfigurationError);
  });

  it("refuses a tree selector naming neither ceiling", () => {
    expect(() =>
      service.parseConfiguration({
        custom: [{ label: "Directory Shape", tree: {} }],
        format: "json",
      }),
    ).toThrow(InvalidConfigurationError);
  });

  it("refuses a limit whose value names no unit it knows", () => {
    expect(() =>
      service.resolveConfiguration({
        format: "markdown",
        limits: [{ metric: "codebase.size", value: "8 K" }],
      }),
    ).toThrow(InvalidLimitValueError);
  });

  describe("change types", () => {
    const projects = {
      configuration: "codometer.config.ts",
      marker: "**/project.json",
    };
    const type = {
      emoji: "📄",
      files: "**/*.txt",
      label: "Note",
      plural: "Notes",
    };
    const configure = (...types: Record<string, unknown>[]): unknown => ({
      changes: { projects, types },
      format: "json",
    });

    it("loads a configuration that declares no changes", () => {
      const parsed = service.parseConfiguration({ format: "json" });

      expect(service.resolveConfiguration(parsed)).not.toHaveProperty(
        "changes",
      );
    });

    it("fills every default and turns each glob into a list", () => {
      const parsed = service.parseConfiguration(configure(type));

      expect(service.resolveConfiguration(parsed).changes).toStrictEqual({
        ignore: [],
        projects,
        types: [
          {
            changes: ["created", "updated", "deleted", "moved"],
            countsIgnored: false,
            emoji: "📄",
            exclude: [],
            extent: "file",
            files: ["**/*.txt"],
            folders: [],
            label: "Note",
            name: {
              from: "file",
              prefix: undefined,
              selectors: [],
              trimSuffix: undefined,
            },
            plural: "Notes",
            selector: undefined,
          },
        ],
      });
    });

    it("defaults a type with a selector to its declaration", () => {
      const parsed = service.parseConfiguration(
        configure({ ...type, selector: "ClassDeclaration" }),
      );

      expect(
        service.resolveConfiguration(parsed).changes?.types[0],
      ).toMatchObject({
        extent: "declaration",
        name: { from: "declaration" },
        selector: "ClassDeclaration",
      });
    });

    it("defaults a folder type to owning and naming its folder", () => {
      const parsed = service.parseConfiguration(
        configure({ ...type, files: undefined, folders: ["plugins/*"] }),
      );

      expect(
        service.resolveConfiguration(parsed).changes?.types[0],
      ).toMatchObject({
        extent: "folder",
        files: [],
        folders: ["plugins/*"],
        name: { from: "folder" },
      });
    });

    it("keeps everything a type and its changes declare", () => {
      const declared = {
        ...type,
        changes: ["created"],
        countsIgnored: true,
        exclude: ["drafts/**"],
        extent: "stem",
        name: {
          from: "file",
          prefix: "ClassDeclaration > Identifier",
          selectors: ["Literal"],
          trimSuffix: ".txt",
        },
        selector: "CallExpression[callee.name=/^(a|b)$/]",
      };
      const parsed = service.parseConfiguration({
        changes: { ignore: ["**/*.md"], projects, types: [declared] },
        format: "json",
      });

      expect(service.resolveConfiguration(parsed).changes).toStrictEqual({
        ignore: ["**/*.md"],
        projects,
        types: [
          {
            ...declared,
            files: [type.files],
            folders: [],
          },
        ],
      });
    });

    it.each([
      ["neither files nor folders", { files: undefined }, /"Note".*add one/u],
      ["an empty list of files", { files: [] }, /"Note".*add one/u],
      ["both files and folders", { folders: "a/*" }, /"Note".*remove one/u],
      [
        "folders with a selector",
        { files: undefined, folders: "a/*", selector: "Literal" },
        /"Note".*remove "selector"/u,
      ],
      [
        "folders with name selectors",
        { files: undefined, folders: "a/*", name: { selectors: ["Literal"] } },
        /"Note".*remove "name\.selectors"/u,
      ],
      [
        "folders with a name prefix",
        { files: undefined, folders: "a/*", name: { prefix: "Literal" } },
        /"Note".*remove "name\.prefix"/u,
      ],
      [
        "folders with an extent",
        { extent: "folder", files: undefined, folders: "a/*" },
        /"Note".*remove "extent"/u,
      ],
      [
        "a declaration extent without a selector",
        { extent: "declaration" },
        /"Note".*add a "selector"/u,
      ],
      [
        "a selector that does not parse",
        { selector: "[" },
        /"Note".*"selector"/u,
      ],
      [
        "a name selector that does not parse",
        { name: { selectors: ["Literal", "["] } },
        /"Note".*"name\.selectors\[1\]"/u,
      ],
      [
        "a name prefix that does not parse",
        { name: { prefix: "[" } },
        /"Note".*"name\.prefix"/u,
      ],
    ])("refuses %s, naming the type", (_case, overrides, message) => {
      expect(() =>
        service.parseConfiguration(configure({ ...type, ...overrides })),
      ).toThrow(message);
    });

    it.each([
      [
        "a declaration name without a selector",
        { name: { from: "declaration" } },
        /"Note".*add a "selector"/u,
      ],
      ["an empty list of changes", { changes: [] }, /"Note".*"changes"/u],
      ["a misspelled type key", { countIgnored: true }, /countIgnored/u],
      ["a misspelled name key", { name: { form: "file" } }, /form/u],
    ])("refuses %s, naming it", (_case, overrides, message) => {
      expect(() =>
        service.parseConfiguration(configure({ ...type, ...overrides })),
      ).toThrow(message);
    });

    it.each([
      ["changes", { ignored: [], projects, types: [] }, /ignored/u],
      [
        "projects",
        { projects: { ...projects, markers: "a" }, types: [] },
        /markers/u,
      ],
    ])("refuses a misspelled key in %s", (_case, changes, message) => {
      expect(() =>
        service.parseConfiguration({ changes, format: "json" }),
      ).toThrow(message);
    });

    it("refuses two types sharing a label", () => {
      expect(() => service.parseConfiguration(configure(type, type))).toThrow(
        /share the label "Note"/u,
      );
    });
  });
});
