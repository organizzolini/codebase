import { access, mkdir, writeFile } from "node:fs/promises";

import { describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorRenderSummariesService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderSummariesCommand } from "./render-summaries.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

vi.mock(import("node:fs/promises"));

const MOCKS = [SempientorRenderSummariesService];

/** The command's testing module with its mocked service. */
interface Built extends BuiltTestingModule<RenderSummariesCommand> {
  service: DeepMocked<SempientorRenderSummariesService>;
}

/** The command built over a mocked service that answers with an index and one survey. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(RenderSummariesCommand, {
    mocks: MOCKS,
  });
  const service = built.mock(SempientorRenderSummariesService);

  service.renderSummaries.mockResolvedValue({
    count: 1,
    files: [
      { name: "index.md", text: "# index\n" },
      { name: "morphological-abc.md", text: "# survey\n" },
    ],
  });
  vi.mocked(access).mockRejectedValue(
    Object.assign(new Error("missing"), { code: "ENOENT" }),
  );

  return { ...built, service };
}

describe(RenderSummariesCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderSummariesCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(RenderSummariesCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(RenderSummariesCommand, { mocks: MOCKS });
  });

  it("parses its options", async () => {
    const { instance } = await build();

    expect(instance.parseOverwrite()).toBe(true);
    expect(instance.parseOutputDirectory("surveys")).toBe("surveys");
  });

  it("writes the index and each summary to the default folder and logs the count", async () => {
    expect.hasAssertions();

    const { instance, logger } = await build();

    await instance.run([], {});

    expect(mkdir).toHaveBeenCalledWith("output/surveys", { recursive: true });
    expect(writeFile).toHaveBeenCalledWith(
      "output/surveys/index.md",
      "# index\n",
      "utf8",
    );
    expect(writeFile).toHaveBeenCalledWith(
      "output/surveys/morphological-abc.md",
      "# survey\n",
      "utf8",
    );
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Rendered"),
      undefined,
      { count: 1, outputDirectory: "output/surveys" },
    );
  });

  it("refuses to overwrite and writes nothing, naming the files and the flag", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    vi.mocked(access).mockResolvedValue(undefined);
    vi.mocked(writeFile).mockClear();
    vi.mocked(mkdir).mockClear();

    await expect(instance.run([], { outputDirectory: "docs" })).rejects.toThrow(
      "docs/index.md, docs/morphological-abc.md already exist; pass --overwrite",
    );
    expect(writeFile).not.toHaveBeenCalled();
    expect(mkdir).not.toHaveBeenCalled();
  });

  it("does not take an unreadable file for a missing one", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    vi.mocked(access).mockRejectedValue(
      Object.assign(new Error("denied"), { code: "EACCES" }),
    );

    await expect(instance.run([], {})).rejects.toThrow("denied");
  });

  it("does not take a rejection that is not an error for a missing file", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    vi.mocked(access).mockRejectedValue("odd");

    await expect(instance.run([], {})).rejects.toBe("odd");
  });

  it("replaces existing files with --overwrite", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    vi.mocked(access).mockResolvedValue(undefined);

    await instance.run([], { outputDirectory: "docs", overwrite: true });

    expect(mkdir).toHaveBeenCalledWith("docs", { recursive: true });
    expect(writeFile).toHaveBeenCalledWith(
      "docs/index.md",
      "# index\n",
      "utf8",
    );
  });

  it("lets a render error through, so the command exits non-zero", async () => {
    expect.hasAssertions();

    const { instance, service } = await build();

    service.renderSummaries.mockRejectedValue(new Error("no database"));

    await expect(instance.run([], {})).rejects.toThrow("no database");
  });
});
