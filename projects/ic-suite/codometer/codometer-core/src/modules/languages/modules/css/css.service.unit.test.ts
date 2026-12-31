import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { writeSourceFiles } from "../../../../../testing/source-files";
import { SourceFilesService } from "../../../discovery/modules/source-files/source-files.service";

import { CssService } from "./css.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

describe(CssService, () => {
  let service: CssService;
  let loggerService: DeepMocked<LoggerService>;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(CssService, {
      providers: [SourceFilesService],
    });

    service = instance;
    loggerService = await module.resolve(LoggerService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CssService, {
      providers: [SourceFilesService],
    });

    expect(instance).toBeInstanceOf(CssService);
  });

  it("counts rules, selectors, declarations, and at-rules", () => {
    const { files: cssFiles, workingDirectory } = writeSourceFiles({
      "styles.css": [
        "/* Theme tokens */",
        ":root {",
        "  --brand: #22c55e;",
        "}",
        "a, button {",
        "  color: var(--brand);",
        "  cursor: pointer;",
        "}",
        "@media (min-width: 40rem) {",
        "  a {",
        "    color: red;",
        "  }",
        "}",
      ].join("\n"),
    });

    const result = service.analyze({ cssFiles, workingDirectory });

    expect(result.files).toBe(1);
    expect(result.rules).toBe(3);
    // `a, button` is one rule holding two selectors.
    expect(result.selectors).toBe(4);
    expect(result.declarations).toBe(4);
    expect(result.customProperties).toBe(1);
    expect(result.atRules).toBe(1);
    expect(result.mediaQueries).toBe(1);
    expect(result.comments).toBe(1);
  });

  it("counts an at-rule that is not a media query", () => {
    const { files: cssFiles, workingDirectory } = writeSourceFiles({
      "imports.css":
        '@import url("reset.css");\n@supports (display: grid) {\n  a { color: red; }\n}\n',
    });

    const result = service.analyze({ cssFiles, workingDirectory });

    expect(result.atRules).toBe(2);
    expect(result.mediaQueries).toBe(0);
  });

  it("skips an unreadable file and warns", () => {
    const result = service.analyze({
      cssFiles: ["missing.css"],
      workingDirectory: "/repo",
    });

    expect(result.files).toBe(0);
    expect(loggerService.warn).toHaveBeenCalledWith(
      "🎨 Skipped CSS analysis",
      undefined,
      expect.objectContaining({ filePath: "missing.css" }),
    );
  });
});
