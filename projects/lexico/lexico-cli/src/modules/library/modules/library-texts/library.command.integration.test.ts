import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import { getRepositoryToken } from "@nestjs/typeorm";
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
  LibrarySource,
  LibraryText,
} from "@codebase/lexico-db";
import { LoggerModule, LoggerService } from "@codebase/observability";
import { startPostgresContainer } from "@codebase/persistence/testing";

import {
  edcsAnswer,
  LATIN_HOST,
  latinPage,
  librarySite,
  teiDocument,
} from "../../../../../testing/library-sources";
import { LibraryCommand } from "../../library.command";
import { LibraryModule } from "../../library.module";

import type { LibraryCommandOptions } from "../../library.types";
import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";
import type { MockInstance } from "vitest";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

const CSEL = "corpus-scriptorum-ecclesiasticorum-latinorum";
const EDCS = "epigraphik-datenbank-clauss-slaby";
const OPEN_LATIN = "open-greek-and-latin";

/** A work of two books and a preface, as Perseus nests them. */
const NESTED = `<TEI><titleStmt><author>Gaius Test</author><title>Big Work</title></titleStmt><text><body><p n="0">Proemium</p><div type="textpart" subtype="book" n="1"><p n="1">Arma</p></div></body></text></TEI>`;

/** Every text the fixtures below give, as positions in byte order. */
const POSITIONS = [
  `${CSEL}/gaius-test/cantus`,
  `${CSEL}/gaius-test/hymnus`,
  `${EDCS}/${EDCS}/roma/edcs-1`,
  `${EDCS}/${EDCS}/roma/edcs-2`,
  `${OPEN_LATIN}/cato/agri`,
  `${OPEN_LATIN}/cato/libri/primus`,
  "perseus/gaius-test/big-work/book-1",
  "perseus/gaius-test/big-work/index",
  "perseus/gaius-test/carmina",
  "thelatinlibrary/addison/hymnus-html",
  "thelatinlibrary/cato/cato-agri-html",
  "thelatinlibrary/ennius/annales-html",
];

describe("library command", { timeout: 120_000 }, () => {
  let container: StartedPostgresContainer;
  let application: TestingModule;
  let dataSource: DataSource;
  let info: MockInstance<LoggerService["info"]>;
  let directory: string;

  beforeAll(async () => {
    container = await startPostgresContainer({
      analytical: true,
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: "lexico",
    });
    for (const [name, value] of Object.entries(container.environment)) {
      vi.stubEnv(name, value);
    }
    application = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
        LexicoDatabaseModule,
        LoggerModule,
        LibraryModule,
      ],
    }).compile();
    dataSource = application.get(DataSource, { strict: false });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  const source = async (
    name: string,
    at: string,
    content: string,
  ): Promise<void> => {
    await dataSource
      .getRepository(LibrarySource)
      .upsert({ content, path: at, source: name }, ["source", "path"]);
  };

  const committed = async (at: string, content: string): Promise<void> => {
    const file = path.join(
      directory,
      "data",
      "library",
      OPEN_LATIN,
      `${at}.md`,
    );
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content, "utf8");
  };

  /** A row of `library_texts` left by an earlier run. */
  const stale = async (position: string): Promise<void> => {
    const [name = "", author = "", ...parts] = position.split("/");
    await dataSource.getRepository(LibraryText).insert({
      author,
      content: "stale",
      path: parts.join("/"),
      source: name,
    });
  };

  const seedSources = async (): Promise<void> => {
    await source("perseus", "data/a-lat1.xml", teiDocument("carmina", "Cano"));
    await source("perseus", "data/b-lat1.xml", NESTED);
    await source(CSEL, "data/a-lat1.xml", teiDocument("hymnus", "Arma virum"));
    await source(CSEL, "data/b-lat1.xml", teiDocument("cantus", "Cano"));
    await source(EDCS, "chunk-0.json", edcsAnswer("EDCS-1", "EDCS-2"));
    for (const [url, page] of Object.entries(librarySite())) {
      if (!url.startsWith(LATIN_HOST) || typeof page !== "string") continue;
      let at = url.slice(LATIN_HOST.length);
      if (at === "" || at.endsWith("/")) at += "index.html";
      await source("latin-library", at, page);
    }
  };

  beforeEach(async () => {
    await dataSource.query("DELETE FROM lexico.library_sources");
    await dataSource.query("DELETE FROM lexico.library_texts");
    vi.restoreAllMocks();
    directory = await mkdtemp(path.join(tmpdir(), "library-command-"));
    vi.spyOn(process, "cwd").mockReturnValue(directory);
    info = vi.spyOn(LoggerService.prototype, "info");
    await seedSources();
    await committed("cato/agri", "# Agri.\n\nCano\n");
    await committed("cato/libri/primus", "# Primus.\n\nDuo\n");
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await application.close();
    await container.stop();
  });

  const run = async (options: LibraryCommandOptions = {}): Promise<void> => {
    await application.get(LibraryCommand, { strict: false }).run([], options);
  };

  const rows = async (): Promise<LibraryText[]> =>
    await dataSource.getRepository(LibraryText).find();

  const stored = async (): Promise<string[]> => {
    const found = await rows();
    return found
      .map((row) => `${row.source}/${row.author}/${row.path}`)
      .toSorted();
  };

  /** What a run leaves, without ids and dates. */
  const contents = async (): Promise<string[]> => {
    const found = await rows();
    return found
      .map((row) => `${row.source}/${row.author}/${row.path}\n${row.content}`)
      .toSorted();
  };

  const positions = (): string[] =>
    info.mock.calls
      .filter(([message]) => message === "📍 Reached position")
      .map((call) => String(call[2]?.["position"]));

  it("stores one row a text, however often it runs", async () => {
    await run();

    await expect(stored()).resolves.toStrictEqual(POSITIONS);
    const first = await rows();

    await run();

    await expect(rows()).resolves.toStrictEqual(first);
  });

  it("logs each source's first position as it reaches it", async () => {
    await run();

    expect(positions()).toStrictEqual([
      `${CSEL}/gaius-test/cantus`,
      `${EDCS}/${EDCS}/roma/edcs-1`,
      `${OPEN_LATIN}/cato/agri`,
      "perseus/gaius-test/big-work/book-1",
      "thelatinlibrary/addison/hymnus-html",
    ]);
  });

  it("stores and removes only the texts in the range", async () => {
    await stale("perseus/gaius-test/aaa");
    await stale("perseus/gaius-test/bbb");
    await stale("perseus/gaius-test/zzz");

    await run({
      end: "perseus/gaius-test/big-work/index",
      start: "perseus/gaius-test/b",
    });

    await expect(stored()).resolves.toStrictEqual([
      "perseus/gaius-test/aaa",
      "perseus/gaius-test/big-work/book-1",
      "perseus/gaius-test/big-work/index",
      "perseus/gaius-test/zzz",
    ]);
  });

  it("removes a text its source no longer produces", async () => {
    const gone = [CSEL, EDCS, OPEN_LATIN, "perseus", "thelatinlibrary"].map(
      (name) => `${name}/gone/text`,
    );
    for (const position of gone) await stale(position);

    await run();

    await expect(stored()).resolves.toStrictEqual(POSITIONS);
  });

  it.each([
    ["a Perseus file without an author", "perseus", "data/c-lat1.xml", "<x/>"],
    ["a CSEL file that is not TEI", CSEL, "data/c-lat1.xml", "<html/>"],
    ["an EDCS chunk that is not JSON", EDCS, "chunk-1000.json", "<html>"],
    ["an EDCS record with no id", EDCS, "chunk-1000.json", '{"data":[{}]}'],
    [
      "a Latin Library index that lists nothing",
      "latin-library",
      "index.html",
      "",
    ],
  ])(
    "removes nothing of a source with %s",
    async (_name, name, at, content) => {
      const provider = name === "latin-library" ? "thelatinlibrary" : name;
      await stale(`${provider}/gone/text`);
      await source(name, at, content);

      await run();

      await expect(stored()).resolves.toContain(`${provider}/gone/text`);
    },
  );

  it("fails naming a source that did not load, and stores the others", async () => {
    await stale("thelatinlibrary/gone/text");
    await dataSource
      .getRepository(LibrarySource)
      .delete({ path: "cato.html", source: "latin-library" });

    await expect(run()).rejects.toThrow(
      "Failed loading the library sources: thelatinlibrary",
    );

    await expect(stored()).resolves.toContain("thelatinlibrary/gone/text");
    await expect(stored()).resolves.toContain("perseus/gaius-test/carmina");
  });

  /** Stores everything, then stores one input again as `content`. */
  const breakInput = async (
    name: string,
    at: string,
    content: null | string,
  ): Promise<string[]> => {
    await run();
    const first = await contents();
    await stale(
      `${name === "latin-library" ? "thelatinlibrary" : name}/gone/text`,
    );
    await (content === null
      ? dataSource
          .getRepository(LibrarySource)
          .delete({ path: at, source: name })
      : source(name, at, content));
    await run();
    return first;
  };

  const tei = teiDocument("hymnus", "Arma virum");

  it.each([
    ["a blank work page", "latin-library", "cato/agri.html", ""],
    ["a missing work page", "latin-library", "cato/agri.html", null],
    [
      "a Perseus file with an empty body",
      "perseus",
      "data/a-lat1.xml",
      teiDocument("carmina", ""),
    ],
    [
      "a cut-off Perseus file",
      "perseus",
      "data/b-lat1.xml",
      NESTED.slice(0, NESTED.indexOf("<div")),
    ],
    [
      "a CSEL file with an empty body",
      CSEL,
      "data/a-lat1.xml",
      teiDocument("hymnus", ""),
    ],
    [
      "a cut-off CSEL file",
      CSEL,
      "data/a-lat1.xml",
      tei.slice(0, tei.indexOf(" virum")),
    ],
    [
      "an EDCS record with no inscription",
      EDCS,
      "chunk-0.json",
      edcsAnswer("EDCS-1", "EDCS-2").replace("<b>Dis</b> Manibus EDCS-1", ""),
    ],
  ])(
    "keeps the texts of %s, and removes the gone",
    async (_name, name, at, content) => {
      const first = await breakInput(name, at, content);

      await expect(contents()).resolves.toStrictEqual(first);
    },
  );

  it.each([
    ["a category page listing nobody", "latin-library", "misc.html", ""],
    ["an author page with no works or text", "latin-library", "cato.html", ""],
    [
      "a Perseus file cut off inside its title",
      "perseus",
      "data/a-lat1.xml",
      "<TEI><titleStmt><author>Gaius Test</author><title>ca",
    ],
    [
      "a CSEL file cut off inside its title",
      CSEL,
      "data/a-lat1.xml",
      "<TEI><titleStmt><author>Gaius Test</author><title>hym",
    ],
  ])(
    "removes nothing of a source with %s",
    async (_name, name, at, content) => {
      await breakInput(name, at, content);

      const provider = name === "latin-library" ? "thelatinlibrary" : name;
      const left = await stored();
      expect(left).toStrictEqual(
        expect.arrayContaining([...POSITIONS, `${provider}/gone/text`]),
      );
    },
  );

  it("removes a work its author's page no longer lists", async () => {
    await source(
      "latin-library",
      "cato.html",
      latinPage("cato", "cato/agri.html", "cato/libri.html"),
    );
    await source("latin-library", "cato/libri.html", latinPage("libri"));
    await run();
    await expect(stored()).resolves.toContain(
      "thelatinlibrary/cato/cato-libri-html",
    );

    await source(
      "latin-library",
      "cato.html",
      latinPage("cato", "cato/agri.html"),
    );
    await run();

    await expect(stored()).resolves.toStrictEqual(POSITIONS);
  });

  it("keeps an author's works when their page answers as a plain notice", async () => {
    await run();
    await source("latin-library", "cato.html", "<p>Service unavailable</p>");

    await run();

    await expect(stored()).resolves.toStrictEqual(
      expect.arrayContaining(POSITIONS),
    );
  });

  it("removes nothing of a source with no stored rows", async () => {
    for (const name of [CSEL, EDCS, OPEN_LATIN, "perseus", "thelatinlibrary"]) {
      await stale(`${name}/gone/text`);
    }
    await dataSource.query("DELETE FROM lexico.library_sources");
    await rm(path.join(directory, "data"), { recursive: true });

    await expect(run()).rejects.toThrow(
      `Failed loading the library sources: ${OPEN_LATIN}, thelatinlibrary`,
    );

    await expect(rows()).resolves.toHaveLength(5);
  });

  it("removes only the given author's texts under --author", async () => {
    await stale("perseus/gaius-test/gone");
    await stale("perseus/other/kept");

    await run({ author: "gaius-test" });

    await expect(stored()).resolves.toStrictEqual([
      `${CSEL}/gaius-test/cantus`,
      `${CSEL}/gaius-test/hymnus`,
      "perseus/gaius-test/big-work/book-1",
      "perseus/gaius-test/big-work/index",
      "perseus/gaius-test/carmina",
      "perseus/other/kept",
    ]);
  });

  it("removes nothing under --text", async () => {
    await stale("perseus/gaius-test/kept");

    await run({ provider: "perseus", text: "gaius-test/carmina" });

    await expect(stored()).resolves.toStrictEqual([
      "perseus/gaius-test/carmina",
      "perseus/gaius-test/kept",
    ]);
  });

  it("touches only the source --provider names", async () => {
    await stale(`${CSEL}/gone/text`);
    await stale(`${OPEN_LATIN}/gone/text`);

    await run({ provider: OPEN_LATIN });

    await expect(stored()).resolves.toStrictEqual([
      `${CSEL}/gone/text`,
      `${OPEN_LATIN}/cato/agri`,
      `${OPEN_LATIN}/cato/libri/primus`,
    ]);
  });

  it("keeps the last Perseus text and the first EDCS text of one path", async () => {
    await source(
      "perseus",
      "data/c-lat1.xml",
      teiDocument("carmina", "Virumque"),
    );
    await source(
      EDCS,
      "chunk-1000.json",
      edcsAnswer("EDCS-1").replace("Manibus", "Virumque"),
    );

    await run();

    await expect(stored()).resolves.toStrictEqual(POSITIONS);
    const found = await contents();
    expect(found.find((text) => text.includes("carmina"))).toContain(
      "Virumque",
    );
    expect(found.find((text) => text.startsWith(EDCS))).toContain("Manibus");
  });

  it("drops an escaped NUL an EDCS record parses into", async () => {
    await source(
      EDCS,
      "chunk-0.json",
      edcsAnswer("EDCS-1").replaceAll("Manibus", String.raw`Mani\u0000bus`),
    );

    await run({ provider: EDCS });

    const [row] = await dataSource
      .getRepository(LibraryText)
      .find({ order: { path: "ASC" } });
    expect(row?.content).toContain("Dis Manibus EDCS-1");
    expect(row?.content).not.toContain(String.raw`\0`);
  });

  it("leaves the same rows when stopped and run again from its last position", async () => {
    const ids = Array.from(
      { length: 1200 },
      (_, index) => `EDCS-${String(index).padStart(4, "0")}`,
    );
    const seed = async (): Promise<void> => {
      await dataSource.query("DELETE FROM lexico.library_texts");
      await stale(`${EDCS}/${EDCS}/aaa/gone`);
      await stale(`${EDCS}/${EDCS}/zzz/gone`);
    };
    await source(EDCS, "chunk-0.json", edcsAnswer(...ids));
    await seed();
    await run();
    const whole = await contents();

    await seed();
    info.mockClear();
    const texts = application.get<DataSource["manager"]["getRepository"]>(
      getRepositoryToken(LibraryText),
      { strict: false },
    ) as unknown as ReturnType<DataSource["getRepository"]>;
    const upsert = texts.upsert.bind(texts);
    let calls = 0;
    const spy = vi
      .spyOn(texts, "upsert")
      .mockImplementation(async (...args) => {
        calls++;
        // The CSEL batch, then the second EDCS one.
        if (calls === 3) throw new Error("killed");
        return await upsert(...args);
      });
    await expect(run()).rejects.toThrow("killed");
    spy.mockRestore();
    const last = positions().at(-1) ?? "";

    await run({ start: last });

    expect(last).toBe(`${EDCS}/${EDCS}/roma/edcs-0499`);
    await expect(contents()).resolves.toStrictEqual(whole);
  });
});
