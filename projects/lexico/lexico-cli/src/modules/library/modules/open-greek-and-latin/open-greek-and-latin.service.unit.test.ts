import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OpenGreekAndLatinService } from "./open-greek-and-latin.service";

describe(OpenGreekAndLatinService, () => {
  const service = new OpenGreekAndLatinService();

  beforeEach(async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "committed-"));
    vi.spyOn(process, "cwd").mockReturnValue(directory);
    const source = path.join(directory, "data", "library", service.name);
    for (const file of [
      "README.md",
      "ennius/notes.txt",
      "ennius/annales.md",
      "ennius/libri/primus.md",
      "livy/preface.md",
    ]) {
      await mkdir(path.dirname(path.join(source, file)), { recursive: true });
      await writeFile(path.join(source, file), file, "utf8");
    }
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(OpenGreekAndLatinService);

    expect(instance).toBeInstanceOf(OpenGreekAndLatinService);
  });

  it.each([
    [{}, ["ennius/annales", "ennius/libri/primus", "livy/preface"]],
    [{ author: "livy" }, ["livy/preface"]],
    [{ text: "ennius/libri/primus" }, ["ennius/libri/primus"]],
  ])("loads the markdown of %o", async (options, texts) => {
    const library = {
      kept: new Set<string>(),
      texts: new Map<string, string>(),
      unreadable: new Set<string>(),
    };

    await service.ingest(library, options);

    expect([...library.texts.keys()].toSorted()).toStrictEqual(texts);
    expect(library.texts.get(texts[0] ?? "")).toBe(`${texts[0]}.md`);
    expect(library.unreadable.size).toBe(0);
  });
});
