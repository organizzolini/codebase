import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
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
  LibrarySource,
} from "@codebase/lexico-db";
import { LoggerModule, LoggerService } from "@codebase/observability";
import { startPostgresContainer } from "@codebase/persistence/testing";

import {
  CSEL_HOST,
  CSEL_TREE,
  edcsAnswer,
  edcsChunk,
  LATIN_HOST,
  latinPage,
  librarySite,
  PERSEUS_HOST,
  PERSEUS_TREE,
  teiDocument,
  XML_PATHS,
} from "../../../../../testing/library-sources";
import { LibraryModule } from "../../library.module";
import { CorpusScriptorumEcclesiasticorumLatinorumLibraryService } from "../corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum-library.service";
import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "../corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command";
import { CorpusScriptorumEcclesiasticorumLatinorumModule } from "../corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.module";
import { EpigraphikDatenbankClaussSlabyLibraryService } from "../epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby-library.service";
import { EpigraphikDatenbankClaussSlabyCommand } from "../epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command";
import { EpigraphikDatenbankClaussSlabyModule } from "../epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.module";
import { LatinLibraryProviderService } from "../latin-library/latin-library-provider.service";
import { LatinLibraryCommand } from "../latin-library/latin-library.command";
import { LatinLibraryModule } from "../latin-library/latin-library.module";
import { PerseusLibraryService } from "../perseus/perseus-library.service";
import { PerseusCommand } from "../perseus/perseus.command";
import { PerseusModule } from "../perseus/perseus.module";

import type { Site } from "../../../../../testing/library-sources";
import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";
import type { MockInstance } from "vitest";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

const CSEL = "corpus-scriptorum-ecclesiasticorum-latinorum";
const EDCS = "epigraphik-datenbank-clauss-slaby";

/** The pages every Latin Library run reads, whatever its range: the listing. */
const LATIN_LISTING = ["index.html", "misc.html"];

describe("library source commands", { timeout: 60_000 }, () => {
  let container: StartedPostgresContainer;
  let application: TestingModule;
  let dataSource: DataSource;
  let info: MockInstance<LoggerService["info"]>;
  let site: Site;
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
        CorpusScriptorumEcclesiasticorumLatinorumModule,
        EpigraphikDatenbankClaussSlabyModule,
        LatinLibraryModule,
        LibraryModule,
        PerseusModule,
      ],
    }).compile();
    dataSource = application.get(DataSource, { strict: false });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await dataSource.query("DELETE FROM lexico.library_sources");
    vi.restoreAllMocks();
    directory = await mkdtemp(path.join(tmpdir(), "library-sources-"));
    vi.spyOn(process, "cwd").mockReturnValue(directory);
    info = vi.spyOn(LoggerService.prototype, "info");
    site = librarySite();
    vi.stubGlobal("fetch", async (input: string) => {
      const answer = site[input] ?? 404;
      return await Promise.resolve(
        typeof answer === "number"
          ? new Response("", { status: answer })
          : new Response(answer),
      );
    });
  });

  afterAll(async () => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    await application.close();
    await container.stop();
  });

  const perseus = (): PerseusCommand =>
    application.get(PerseusCommand, { strict: false });
  const csel = (): CorpusScriptorumEcclesiasticorumLatinorumCommand =>
    application.get(CorpusScriptorumEcclesiasticorumLatinorumCommand, {
      strict: false,
    });
  const edcs = (): EpigraphikDatenbankClaussSlabyCommand =>
    application.get(EpigraphikDatenbankClaussSlabyCommand, { strict: false });
  const latin = (): LatinLibraryCommand =>
    application.get(LatinLibraryCommand, { strict: false });

  const rows = async (source: string): Promise<LibrarySource[]> =>
    await dataSource.getRepository(LibrarySource).find({ where: { source } });

  const paths = async (source: string): Promise<string[]> => {
    const stored = await rows(source);
    return stored.map((row) => row.path).toSorted();
  };

  const row = async (source: string, at: string): Promise<LibrarySource> =>
    await dataSource
      .getRepository(LibrarySource)
      .findOneByOrFail({ path: at, source });

  const positions = (): unknown[] =>
    info.mock.calls
      .filter(([message]) => message === "📍 Reached position")
      .map((call) => call[2]?.["position"]);

  describe.each([
    {
      command: perseus,
      host: PERSEUS_HOST,
      source: "perseus",
      tree: PERSEUS_TREE,
    },
    { command: csel, host: CSEL_HOST, source: CSEL, tree: CSEL_TREE },
  ])("$source", ({ command, host, source, tree }) => {
    const first = "data/phi1/b-lat1.xml";

    it("stores each file of the tree, in byte order", async () => {
      await command().run();

      expect(positions()).toStrictEqual([
        "data/Zed/c-lat1.xml",
        "data/phi1/b-lat1.xml",
        "data/phi2/a-lat1.xml",
      ]);
      await expect(paths(source)).resolves.toStrictEqual(positions());
      await expect(row(source, first)).resolves.toMatchObject({
        content: site[host + first],
      });
    });

    it("replaces the row on a second run, without NUL characters", async () => {
      await command().run();
      const before = await row(source, first);
      site[host + first] = teiDocument("again", "can\u0000to");

      await command().run();

      const after = await row(source, first);
      expect(after.id).toBe(before.id);
      expect(after.content).toBe(teiDocument("again", "canto"));
      await expect(rows(source)).resolves.toHaveLength(3);
    });

    it("keeps the old row when a fetch fails and reads the rest", async () => {
      await command().run();
      const before = await row(source, "data/Zed/c-lat1.xml");
      site[`${host}data/Zed/c-lat1.xml`] = 500;
      site[host + first] = teiDocument("again", "cano");

      await command().run();

      await expect(row(source, "data/Zed/c-lat1.xml")).resolves.toStrictEqual(
        before,
      );
      await expect(row(source, first)).resolves.toMatchObject({
        content: teiDocument("again", "cano"),
      });
    });

    it("reads only the range, ends included", async () => {
      await command().run([], { end: first, start: first });

      await expect(paths(source)).resolves.toStrictEqual([first]);
    });

    it("takes bounds that match no file", async () => {
      await command().run([], { end: "data/phi1z", start: "data/a" });

      await expect(paths(source)).resolves.toStrictEqual([first]);
    });

    it("fails when every fetch failed, keeping the rows", async () => {
      await command().run();
      const before = await rows(source);
      for (const path of XML_PATHS) site[host + path] = 403;

      await expect(command().run()).rejects.toThrow(/Every fetch failed/);
      await expect(rows(source)).resolves.toStrictEqual(before);
    });

    it("succeeds on a range that matches nothing", async () => {
      await expect(
        command().run([], { end: "a", start: "b" }),
      ).resolves.toBeUndefined();
    });

    it("stops at a tree it cannot list", async () => {
      site[tree] = 503;

      await expect(command().run()).rejects.toThrow(/tree/);
      await expect(rows(source)).resolves.toStrictEqual([]);
    });
  });

  describe(EDCS, () => {
    it("stores each chunk until the empty one", async () => {
      await edcs().run();

      await expect(paths(EDCS)).resolves.toStrictEqual([
        "chunk-0.json",
        "chunk-1000.json",
        "chunk-2000.json",
      ]);
      expect(positions()).toStrictEqual(["0", "1000", "2000", "3000"]);
      const { content } = await row(EDCS, "chunk-0.json");
      expect(JSON.parse(content)).toStrictEqual(
        JSON.parse(edcsAnswer("EDCS-1")),
      );
    });

    it("replaces the row on a second run", async () => {
      await edcs().run();
      const before = await row(EDCS, "chunk-0.json");
      site[edcsChunk(0)] = edcsAnswer("EDCS-9");

      await edcs().run();

      const after = await row(EDCS, "chunk-0.json");
      expect(after.id).toBe(before.id);
      expect(after.content).toContain("EDCS-9");
      await expect(rows(EDCS)).resolves.toHaveLength(3);
    });

    it.each([
      ["refused", 403],
      ["not JSON", "<html>"],
      ["of another shape", "{}"],
    ])(
      "keeps the old row when a chunk is %s and reads on",
      async (_name, answer) => {
        await edcs().run();
        const before = await row(EDCS, "chunk-0.json");
        site[edcsChunk(0)] = answer;
        site[edcsChunk(1000)] = edcsAnswer("EDCS-9");

        await edcs().run();

        await expect(row(EDCS, "chunk-0.json")).resolves.toStrictEqual(before);
        await expect(row(EDCS, "chunk-1000.json")).resolves.toMatchObject({
          content: expect.stringContaining("EDCS-9") as string,
        });
      },
    );

    it("fails when every fetch failed", async () => {
      site[edcsChunk(0)] = 403;

      await expect(edcs().run([], { end: 999, start: 0 })).rejects.toThrow(
        /Every fetch failed/,
      );
    });

    it("succeeds on a range with no records", async () => {
      await expect(
        edcs().run([], { end: 3999, start: 3000 }),
      ).resolves.toBeUndefined();
    });

    it("reads the chunks holding the records from start to end", async () => {
      await edcs().run([], { end: 1000, start: 1000 });

      await expect(paths(EDCS)).resolves.toStrictEqual(["chunk-1000.json"]);
      expect(positions()).toStrictEqual(["1000"]);
    });

    it("takes record numbers that start no chunk", async () => {
      await edcs().run([], { end: 2001, start: 1999 });

      await expect(paths(EDCS)).resolves.toStrictEqual([
        "chunk-1000.json",
        "chunk-2000.json",
      ]);
    });
  });

  describe("latin-library", () => {
    const source = "latin-library";

    it("stores the listing and everything linked from each author page", async () => {
      await latin().run();

      expect(positions()).toStrictEqual([
        "addison/index.html",
        "cato.html",
        "ennius.html",
      ]);
      await expect(paths(source)).resolves.toStrictEqual([
        "addison/hymnus.html",
        "addison/index.html",
        "annales.html",
        "cato.html",
        "cato/agri.html",
        "ennius.html",
        "index.html",
        "misc.html",
      ]);
    });

    it("replaces the row on a second run", async () => {
      await latin().run();
      const before = await row(source, "cato/agri.html");
      site[`${LATIN_HOST}cato/agri.html`] = latinPage("novus");

      await latin().run();

      const after = await row(source, "cato/agri.html");
      expect(after.id).toBe(before.id);
      expect(after.content).toBe(latinPage("novus"));
      await expect(rows(source)).resolves.toHaveLength(8);
    });

    it("keeps the old row of a page it cannot fetch and still follows its links", async () => {
      await latin().run();
      const before = await row(source, "cato.html");
      site[`${LATIN_HOST}cato.html`] = 500;
      site[`${LATIN_HOST}cato/agri.html`] = latinPage("novus");

      await latin().run();

      await expect(row(source, "cato.html")).resolves.toStrictEqual(before);
      await expect(row(source, "cato/agri.html")).resolves.toMatchObject({
        content: latinPage("novus"),
      });
    });

    it("reads only what is linked from the author pages in range", async () => {
      await latin().run([], { end: "cato.html", start: "cato.html" });

      await expect(paths(source)).resolves.toStrictEqual(
        ["cato.html", "cato/agri.html", ...LATIN_LISTING].toSorted(),
      );
    });

    it("takes bounds that match no author page", async () => {
      await latin().run([], { end: "d", start: "b" });

      expect(positions()).toStrictEqual(["cato.html"]);
    });

    it("fails when every page under the listing failed", async () => {
      site[`${LATIN_HOST}cato.html`] = 403;

      await expect(
        latin().run([], { end: "cato.html", start: "cato.html" }),
      ).rejects.toThrow(/Every fetch failed/);
    });

    it.each([LATIN_HOST, `${LATIN_HOST}misc.html`])(
      "stops at a listing it cannot fetch: %s",
      async (url) => {
        await latin().run();
        site[url] = 503;

        await expect(latin().run()).rejects.toThrow(/list/);
      },
    );
  });

  describe("providers", () => {
    /** Every file a provider wrote, by its path. */
    const written = async (): Promise<Record<string, string>> => {
      const root = path.join(directory, "data", "library");
      const entries = await readdir(root, {
        recursive: true,
        withFileTypes: true,
      });
      const files = entries
        .filter((entry) => entry.isFile())
        .map((entry) => path.join(entry.parentPath, entry.name))
        .toSorted();
      return Object.fromEntries(
        await Promise.all(
          files.map(async (file) => [
            path.relative(root, file),
            await readFile(file, "utf8"),
          ]),
        ),
      ) as Record<string, string>;
    };

    afterAll(async () => {
      await rm(directory, { force: true, recursive: true });
    });

    it("reads Perseus texts from rows", async () => {
      await perseus().run();

      await application.get(PerseusLibraryService, { strict: false }).ingest();

      const files = await written();
      expect(Object.keys(files)).toStrictEqual([
        "perseus/gaius-test/data-phi-1-b-lat-1-xml.md",
        "perseus/gaius-test/data-phi-2-a-lat-1-xml.md",
        "perseus/gaius-test/data-zed-c-lat-1-xml.md",
      ]);
      expect(files["perseus/gaius-test/data-zed-c-lat-1-xml.md"]).toContain(
        "**1** Arma virumque data/Zed/c-lat1.xml",
      );
    });

    it("reads CSEL texts from rows", async () => {
      await csel().run();

      await application
        .get(CorpusScriptorumEcclesiasticorumLatinorumLibraryService, {
          strict: false,
        })
        .ingest();

      const files = await written();
      expect(Object.keys(files)).toStrictEqual([
        `${CSEL}/gaius-test/data-phi-1-b-lat-1-xml.md`,
        `${CSEL}/gaius-test/data-phi-2-a-lat-1-xml.md`,
        `${CSEL}/gaius-test/data-zed-c-lat-1-xml.md`,
      ]);
    });

    it("reads EDCS inscriptions from rows", async () => {
      await edcs().run();

      await application
        .get(EpigraphikDatenbankClaussSlabyLibraryService, { strict: false })
        .ingest();

      const files = await written();
      expect(Object.keys(files)).toStrictEqual([
        `${EDCS}/${EDCS}/roma/edcs-1.md`,
        `${EDCS}/${EDCS}/roma/edcs-2.md`,
        `${EDCS}/${EDCS}/roma/edcs-3.md`,
      ]);
      expect(files[`${EDCS}/${EDCS}/roma/edcs-1.md`]).toContain(
        "**EDCS-1** Dis Manibus EDCS-1",
      );
    });

    it("reads Latin Library works from rows, folders included", async () => {
      await latin().run();

      await application
        .get(LatinLibraryProviderService, { strict: false })
        .ingest();

      const files = await written();
      expect(Object.keys(files)).toStrictEqual([
        "thelatinlibrary/addison/hymnus-html.md",
        "thelatinlibrary/cato/cato-agri-html.md",
        "thelatinlibrary/ennius/annales-html.md",
      ]);
      expect(files["thelatinlibrary/addison/hymnus-html.md"]).toContain(
        "Carmina hymnus incipiunt feliciter.",
      );
    });
  });
});
