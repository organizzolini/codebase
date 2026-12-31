import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { writeSourceFiles } from "../../../../../testing/source-files";
import { SourceFilesService } from "../../../discovery/modules/source-files/source-files.service";

import { YamlService } from "./yaml.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

describe(YamlService, () => {
  let service: YamlService;
  let loggerService: DeepMocked<LoggerService>;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(YamlService, {
      providers: [SourceFilesService],
    });

    service = instance;
    loggerService = await module.resolve(LoggerService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(YamlService, {
      providers: [SourceFilesService],
    });

    expect(instance).toBeInstanceOf(YamlService);
  });

  it("counts mappings, sequences, keys, and scalars", () => {
    const { files: yamlFiles, workingDirectory } = writeSourceFiles({
      "workflow.yml": [
        "name: build",
        "on:",
        "  push:",
        "    branches:",
        "      - main",
        "      - next",
      ].join("\n"),
    });

    const result = service.analyze({ workingDirectory, yamlFiles });

    expect(result.files).toBe(1);
    expect(result.documents).toBe(1);
    // The root, `on`, and `push` mappings.
    expect(result.mappings).toBe(3);
    expect(result.sequences).toBe(1);
    expect(result.keys).toBe(4);
    // Four keys, the `build` value, and the two branch names.
    expect(result.scalars).toBe(7);
    expect(result.maxDepth).toBeGreaterThan(3);
  });

  it("counts every document in a multi-document stream", () => {
    const { files: yamlFiles, workingDirectory } = writeSourceFiles({
      "manifests.yaml": ["kind: Service", "---", "kind: Deployment"].join("\n"),
    });

    const result = service.analyze({ workingDirectory, yamlFiles });

    expect(result.documents).toBe(2);
    expect(result.files).toBe(1);
  });

  it("counts anchors and the aliases that reference them", () => {
    const { files: yamlFiles, workingDirectory } = writeSourceFiles({
      "anchors.yaml": [
        "defaults: &defaults",
        "  retries: 2",
        "job:",
        "  <<: *defaults",
      ].join("\n"),
    });

    const result = service.analyze({ workingDirectory, yamlFiles });

    expect(result.anchors).toBe(1);
    expect(result.aliases).toBe(1);
  });

  it("counts comments without reading a hash inside a string", () => {
    const { files: yamlFiles, workingDirectory } = writeSourceFiles({
      "comments.yaml": [
        "# Leading comment",
        "# Second line of it",
        "color: '#ff0000' # trailing comment",
      ].join("\n"),
    });

    const result = service.analyze({ workingDirectory, yamlFiles });

    expect(result.comments).toBe(3);
    // The hash is part of the value, so the value is still one scalar.
    expect(result.scalars).toBe(2);
  });

  it("reports lines across every analyzed file", () => {
    const { files: yamlFiles, workingDirectory } = writeSourceFiles({
      "one.yaml": "a: 1\nb: 2\n",
      "two.yml": "c: 3\n",
    });

    const result = service.analyze({ workingDirectory, yamlFiles });

    expect(result.files).toBe(2);
    expect(result.lines).toBe(5);
  });

  it("counts an empty document without walking into nothing", () => {
    const { files: yamlFiles, workingDirectory } = writeSourceFiles({
      // A stream of two `---` markers: two documents, each an empty scalar.
      "empty.yaml": "---\n---\n",
    });

    const result = service.analyze({ workingDirectory, yamlFiles });

    expect(result.documents).toBe(2);
    expect(result.mappings).toBe(0);
    expect(result.maxDepth).toBe(1);
  });

  it("counts an explicit key that has no value", () => {
    const { files: yamlFiles, workingDirectory } = writeSourceFiles({
      // `? key` with nothing under it: the pair's value is absent entirely
      // rather than an empty scalar, so there is no node to walk into.
      "explicit.yaml": "? standalone\n",
    });

    const result = service.analyze({ workingDirectory, yamlFiles });

    expect(result.mappings).toBe(1);
    expect(result.keys).toBe(1);
    expect(result.scalars).toBe(1);
  });

  it("walks mappings nested inside a sequence", () => {
    const { files: yamlFiles, workingDirectory } = writeSourceFiles({
      "steps.yaml": [
        "steps:",
        "  - name: checkout",
        "    uses: actions/checkout@v7",
        "  - name: build",
        "    run: pnpm build",
      ].join("\n"),
    });

    const result = service.analyze({ workingDirectory, yamlFiles });

    expect(result.sequences).toBe(1);
    // The root plus one per sequence item.
    expect(result.mappings).toBe(3);
    expect(result.keys).toBe(5);
  });

  it("returns empty metrics when there are no YAML files", () => {
    const result = service.analyze({
      workingDirectory: "/repo",
      yamlFiles: [],
    });

    expect(result).toStrictEqual({
      aliases: 0,
      anchors: 0,
      comments: 0,
      documents: 0,
      files: 0,
      keys: 0,
      lines: 0,
      mappings: 0,
      maxDepth: 0,
      scalars: 0,
      sequences: 0,
    });
  });

  it("skips an unreadable file and warns", () => {
    const result = service.analyze({
      workingDirectory: "/repo",
      yamlFiles: ["missing.yaml"],
    });

    expect(result.files).toBe(0);
    expect(loggerService.warn).toHaveBeenCalledWith(
      "🧾 Skipped YAML analysis",
      undefined,
      expect.objectContaining({ filePath: "missing.yaml" }),
    );
  });
});
