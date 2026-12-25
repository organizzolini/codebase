import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import "reflect-metadata";

import {
  DataSource,
  LEXICO_DATABASE_MIGRATIONS,
  LexicoDatabaseModule,
  LibraryText,
  Line,
  Text,
  Token,
} from "@codebase/lexico-db";
import { LoggerModule, LoggerService } from "@codebase/observability";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { LiteratureCommand } from "../../literature.command";
import { LiteratureModule } from "../../literature.module";
import { LiteratureAttributesService } from "../literature-attributes/literature-attributes.service";

import type { LiteratureCommandOptions } from "../../literature.types";
import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";
import type { MockInstance } from "vitest";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Byte order puts `a-b/x` before `a/x`, unlike comparing part by part. */
const TEXTS = ["a-b/x", "a/book/index", "a/book/one", "a/x", "b/x"];

describe("literature command", { timeout: 60_000 }, () => {
  let container: StartedPostgresContainer;
  let application: TestingModule;
  let dataSource: DataSource;
  let info: MockInstance<LoggerService["info"]>;

  beforeAll(async () => {
    container = await startPostgresContainer({
      analytical: true,
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: "lexico",
    });
    for (const [name, value] of Object.entries(container.environment)) {
      vi.stubEnv(name, value);
    }
    // The service writes its log file beneath the working directory.
    const directory = await mkdtemp(path.join(tmpdir(), "literature-"));
    vi.spyOn(process, "cwd").mockReturnValue(directory);
    application = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
        LexicoDatabaseModule,
        LoggerModule,
        LiteratureModule,
      ],
    }).compile();
    dataSource = application.get(DataSource, { strict: false });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  const empty = async (): Promise<void> => {
    for (const table of ["tokens", "lines", "texts", "authors"]) {
      await dataSource.query(`DELETE FROM lexico.${table}`);
    }
  };

  beforeEach(async () => {
    await empty();
    await dataSource.query("DELETE FROM lexico.library_texts");
    vi.restoreAllMocks();
    info = vi.spyOn(LoggerService.prototype, "info");
    for (const text of TEXTS) {
      const [author = "", ...parts] = text.split("/");
      await dataSource.getRepository(LibraryText).insert({
        author,
        content: `# ${text}\n\n**1** arma virumque\n\ncano, ${author}\n`,
        path: parts.join("/"),
        source: "perseus",
      });
    }
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await application.close();
    await container.stop();
  });

  const run = async (options: LiteratureCommandOptions = {}): Promise<void> => {
    await application
      .get(LiteratureCommand, { strict: false })
      .run([], options);
  };

  const positions = (): string[] =>
    info.mock.calls
      .filter(([message]) => message === "📍 Reached position")
      .map((call) => String(call[2]?.["position"]));

  /** Every text with its parent, lines and tokens, without ids and dates. */
  const literature = async (): Promise<unknown[]> => {
    const texts = await dataSource.getRepository(Text).find({
      order: { slug: "ASC" },
      relations: { parentText: true },
    });
    return await Promise.all(
      texts.map(async (text) => ({
        lines: await dataSource.getRepository(Line).find({
          loadEagerRelations: false,
          order: { index: "ASC" },
          select: { data: true, id: false, index: true, label: true },
          where: { text: { id: text.id } },
        }),
        parent: text.parentText?.slug,
        slug: text.slug,
        tokens: await dataSource.getRepository(Token).count({
          where: { text: { id: text.id } },
        }),
        words: text.wordCount,
      })),
    );
  };

  const slugs = async (): Promise<string[]> => {
    const texts = await dataSource.getRepository(Text).find();
    return texts.map((text) => text.slug).toSorted();
  };

  it("ingests the stored texts in byte order of position", async () => {
    await run();

    expect(positions()).toStrictEqual(TEXTS);
    await expect(slugs()).resolves.toStrictEqual([
      "a-b/x",
      "a/book",
      "a/book/index",
      "a/book/one",
      "a/x",
      "b/x",
    ]);
  });

  it("gives a nested text its parent", async () => {
    await run({ text: "a/book/one" });

    await expect(literature()).resolves.toMatchObject([
      { slug: "a/book" },
      { parent: "a/book", slug: "a/book/one", words: 4 },
    ]);
  });

  it("ingests only the range, ends included", async () => {
    await run({ end: "a/x", start: "a/book/one" });

    expect(positions()).toStrictEqual(["a/book/one", "a/x"]);
  });

  it("leaves no part of a text that fails partway", async () => {
    vi.spyOn(
      application.get(LiteratureAttributesService, { strict: false }),
      "countTokens",
    ).mockImplementationOnce(() => {
      throw new Error("failed");
    });

    await run();

    await expect(slugs()).resolves.not.toContain("a-b/x");
    await expect(dataSource.getRepository(Line).count()).resolves.toBe(8);
  });

  /** Ingests `a/x` as two lines, then stores it again as `content`. */
  const rewrite = async (content: string): Promise<void> => {
    await run({ text: "a/x" });
    await dataSource
      .getRepository(LibraryText)
      .update({ author: "a", path: "x" }, { content });
    await run({ text: "a/x" });
  };

  /** Each line's text and its tokens, in order. */
  const reading = async (): Promise<[string, string[]][]> => {
    const lines = await dataSource.getRepository(Line).find({
      loadEagerRelations: false,
      order: { index: "ASC", tokens: { index: "ASC" } },
      relations: { tokens: true },
    });
    return lines.map((line) => [
      line.data.trim(),
      line.tokens.map((token) => token.data.trim()).filter(Boolean),
    ]);
  };

  it("drops the lines and tokens past the new end of a shrunk text", async () => {
    await rewrite("**1** arma\n");

    await expect(reading()).resolves.toStrictEqual([["arma", ["arma"]]]);
    await expect(dataSource.getRepository(Token).count()).resolves.toBe(1);
  });

  it("keeps the lines of a text that parses to none", async () => {
    await rewrite("# a/x\n");

    await expect(reading()).resolves.toHaveLength(2);
  });

  it("keeps the old lines of a shrunk text that fails", async () => {
    await run({ text: "a/x" });
    const before = await reading();
    vi.spyOn(
      application.get(LiteratureAttributesService, { strict: false }),
      "countTokens",
    ).mockImplementationOnce(() => {
      throw new Error("failed");
    });
    await dataSource
      .getRepository(LibraryText)
      .update({ author: "a", path: "x" }, { content: "**1** arma\n" });

    await run({ text: "a/x" });

    await expect(reading()).resolves.toStrictEqual(before);
  });

  it("leaves the same tables when stopped and run again from its last position", async () => {
    await run();
    const whole = await literature();
    await empty();
    info.mockImplementation((message, _trace, context) => {
      if (
        message === "📍 Reached position" &&
        context?.["position"] === "a/x"
      ) {
        throw new Error("killed");
      }
    });
    await expect(run()).rejects.toThrow("killed");
    info.mockRestore();

    await run({ start: "a/x" });

    await expect(literature()).resolves.toStrictEqual(whole);
  });
});
