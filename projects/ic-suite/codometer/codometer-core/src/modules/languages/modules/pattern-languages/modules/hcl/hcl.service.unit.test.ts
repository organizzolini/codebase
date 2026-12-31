import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { writeSourceFiles } from "../../../../../../../testing/source-files";
import { SourceFilesService } from "../../../../../discovery/modules/source-files/source-files.service";
import { HclSyntaxService } from "../../../../../syntax/modules/hcl-syntax/hcl-syntax.service";
import { ScriptSyntaxService } from "../../../../../syntax/modules/script-syntax/script-syntax.service";
import { SyntaxService } from "../../../../../syntax/syntax.service";

import { HclService } from "./hcl.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

describe(HclService, () => {
  let service: HclService;
  let loggerService: DeepMocked<LoggerService>;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(HclService, {
      providers: [
        SourceFilesService,
        HclSyntaxService,
        ScriptSyntaxService,
        SyntaxService,
      ],
    });

    service = instance;
    loggerService = await module.resolve(LoggerService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(HclService, {
      providers: [
        SourceFilesService,
        HclSyntaxService,
        ScriptSyntaxService,
        SyntaxService,
      ],
    });

    expect(instance).toBeInstanceOf(HclService);
  });

  it("counts blocks by the kind each one opens", () => {
    const { files: hclFiles, workingDirectory } = writeSourceFiles({
      "main.tf": [
        "# Cluster definition",
        'resource "kubernetes_namespace" "app" {',
        '  name = "app-${var.environment}"',
        "}",
        'variable "environment" {',
        "  type = string",
        "}",
        'output "namespace" {',
        "  value = kubernetes_namespace.app.id",
        "}",
      ].join("\n"),
    });

    const result = service.analyze({ hclFiles, workingDirectory });

    expect(result.files).toBe(1);
    expect(result.blocks).toBe(3);
    expect(result.resources).toBe(1);
    expect(result.variables).toBe(1);
    expect(result.outputs).toBe(1);
    // `name`, `type`, and `value` — one per block.
    expect(result.attributes).toBe(3);
    expect(result.interpolations).toBe(1);
    expect(result.comments).toBe(1);
  });

  it("counts data blocks as resources and leaves other kinds unlabelled", () => {
    const { files: hclFiles, workingDirectory } = writeSourceFiles({
      "data.tf": [
        "terraform {",
        '  required_version = ">= 1.0"',
        "}",
        'data "kubernetes_namespace" "existing" {',
        "  metadata = {}",
        "}",
      ].join("\n"),
    });

    const result = service.analyze({ hclFiles, workingDirectory });

    expect(result.blocks).toBe(2);
    // A `data` block reads a resource; a `terraform` block configures the tool
    // and belongs to none of the named kinds.
    expect(result.resources).toBe(1);
    expect(result.variables).toBe(0);
    expect(result.outputs).toBe(0);
  });

  it("counts a double slash comment as a comment", () => {
    const { files: hclFiles, workingDirectory } = writeSourceFiles({
      "vars.tf": "// alternative comment syntax\n",
    });

    const result = service.analyze({ hclFiles, workingDirectory });

    expect(result.comments).toBe(1);
  });

  it("skips a file it cannot parse and counts the rest", () => {
    const { files: hclFiles, workingDirectory } = writeSourceFiles({
      "broken.tf": 'resource "a" "b" {\n',
      "main.tf": "locals { a = 1 }",
    });

    const result = service.analyze({ hclFiles, workingDirectory });

    expect(result).toMatchObject({ blocks: 1, files: 1, lines: 1 });
    expect(loggerService.warn).toHaveBeenCalledWith(
      "🏗️ Skipped HCL analysis",
      undefined,
      {
        filePath: "broken.tf",
        reason: "Unclosed block on line 1",
      },
    );
  });

  it("skips an unreadable file and warns", () => {
    const result = service.analyze({
      hclFiles: ["missing.tf"],
      workingDirectory: "/repo",
    });

    expect(result.files).toBe(0);
    expect(loggerService.warn).toHaveBeenCalledWith(
      "🏗️ Skipped HCL analysis",
      undefined,
      expect.objectContaining({ filePath: "missing.tf" }),
    );
  });
});
