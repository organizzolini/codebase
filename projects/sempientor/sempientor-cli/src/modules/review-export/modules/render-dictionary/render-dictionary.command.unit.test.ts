import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { SempientorRenderDictionaryService } from "@codebase/sempientor-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderDictionaryCommand } from "./render-dictionary.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

vi.mock(import("node:fs/promises"));

const MOCKS = [SempientorRenderDictionaryService];

/** The command's testing module with its mocked service. */
interface Built extends BuiltTestingModule<RenderDictionaryCommand> {
  service: DeepMocked<SempientorRenderDictionaryService>;
}

/** The command built over a mocked service that answers with a small dictionary. */
async function build(): Promise<Built> {
  const built = await buildTestingModule(RenderDictionaryCommand, {
    mocks: MOCKS,
  });
  const service = built.mock(SempientorRenderDictionaryService);

  service.renderDictionary.mockResolvedValue({
    count: 3,
    headwords: 2,
    text: "# dictionary\n",
  });

  return { ...built, service };
}

describe(RenderDictionaryCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderDictionaryCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(RenderDictionaryCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(RenderDictionaryCommand, { mocks: MOCKS });
  });

  it("parses its options", async () => {
    const { instance } = await build();

    expect(instance.parseOverwrite()).toBe(true);
    expect(instance.parseOutput("words.md")).toBe("words.md");
  });

  it("writes the dictionary to the default file and logs the count", async () => {
    expect.hasAssertions();

    const { instance, logger } = await build();

    await instance.run([], {});

    expect(mkdir).toHaveBeenCalledWith("output", { recursive: true });
    expect(writeFile).toHaveBeenCalledExactlyOnceWith(
      "output/dictionary.md",
      "# dictionary\n",
      { encoding: "utf8", flag: "wx" },
    );
    expect(logger.log).toHaveBeenCalledWith(
      expect.stringContaining("Rendered"),
      undefined,
      { count: 3, headwords: 2, output: "output/dictionary.md" },
    );
  });

  it("replaces the named file only with --overwrite", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    await instance.run([], { output: "docs/words.md", overwrite: true });

    expect(mkdir).toHaveBeenCalledWith("docs", { recursive: true });
    expect(writeFile).toHaveBeenCalledWith("docs/words.md", "# dictionary\n", {
      encoding: "utf8",
      flag: "w",
    });
  });

  it("refuses to overwrite an existing file and names the flag", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    vi.mocked(writeFile).mockRejectedValueOnce(
      Object.assign(new Error("exists"), { code: "EEXIST" }),
    );

    await expect(instance.run([], { output: "words.md" })).rejects.toThrow(
      "words.md already exists; pass --overwrite",
    );
  });

  it("lets another write error through unchanged", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    vi.mocked(writeFile).mockRejectedValueOnce(new Error("disk full"));

    await expect(instance.run([], {})).rejects.toThrow("disk full");
  });

  it("lets a write rejection that is not an error through unchanged", async () => {
    expect.hasAssertions();

    const { instance } = await build();

    vi.mocked(writeFile).mockRejectedValueOnce("disk-full-text");

    await expect(instance.run([], {})).rejects.toBe("disk-full-text");
  });

  it("lets a render error through, so the command exits non-zero", async () => {
    expect.hasAssertions();

    const { instance, service } = await build();

    service.renderDictionary.mockRejectedValue(new Error("no database"));

    await expect(instance.run([], {})).rejects.toThrow("no database");
  });

  it("has the license record its header and the summaries point at beside the default output", () => {
    expect.hasAssertions();

    const license = readFileSync(
      path.join(import.meta.dirname, "../../../../../output/LICENSE.md"),
      "utf8",
    );

    expect(license).toContain("CC BY-SA 4.0");
    expect(license).toContain(
      "https://en.wiktionary.org/wiki/Wiktionary:Copyrights",
    );
  });
});
