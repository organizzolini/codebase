import { beforeAll, describe, expect, it, vi } from "vitest";

import { Author, Text } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestionRunService } from "../../../../../ingestion-run/ingestion-run.service";

import { LiteratureTextIngestionService } from "./literature-text-ingestion.service";

import type { IngestTextArguments, LibraryEntry } from "../../literature.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

describe(LiteratureTextIngestionService, () => {
  let service: LiteratureTextIngestionService;
  let logger: DeepMocked<LoggerService>;

  beforeAll(async () => {
    const built = await buildTestingModule(LiteratureTextIngestionService, {
      providers: [IngestionRunService],
    });

    service = built.instance;
    logger = built.mock(LoggerService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      LiteratureTextIngestionService,
      {
        providers: [IngestionRunService],
      },
    );

    expect(instance).toBeInstanceOf(LiteratureTextIngestionService);
  });

  it("sets logger context during construction", () => {
    const initializedService = new LiteratureTextIngestionService(
      logger,
      new IngestionRunService(),
    );

    expect(initializedService).toBeDefined();
    expect(logger.setContext).toHaveBeenCalledWith(
      LiteratureTextIngestionService.name,
    );
  });

  describe("ingestTextWithLogging", () => {
    it("logs start and completion for root text entry", async () => {
      const ingestTextMock = vi.fn<
        (args: IngestTextArguments) => Promise<void>
      >(async (): Promise<void> => {});
      const authorEntity = new Author();
      const textEntry: LibraryEntry = {
        authorSlug: "author",
        path: "work",
        pathParts: [],
        provider: "provider",
        textSlug: "work",
        title: "Work",
      };

      await service.ingestTextWithLogging(
        {
          ingestText: ingestTextMock,
        },
        {
          authorEntity,
          authorSlug: "author",
          currentText: 1,
          parentTexts: new Map<string, Text>(),
          textEntry,
          totalTexts: 2,
        },
      );

      expect(ingestTextMock).toHaveBeenCalledWith({
        author: authorEntity,
        key: { author: "author", path: "work", source: "provider" },
        parentText: undefined,
        textSlugName: "work",
        title: "Work",
      });
      expect(logger.info).toHaveBeenCalledWith(
        "📜 Ingesting text",
        undefined,
        expect.objectContaining({ hierarchy: "", title: "Work" }),
      );
      expect(logger.info).toHaveBeenCalledWith(
        "📜 Ingested text",
        undefined,
        expect.objectContaining({ hierarchy: "", title: "Work" }),
      );
      expect(logger.error).not.toHaveBeenCalled();
    });

    it("resolves parent text hierarchy in logs and ingest arguments", async () => {
      const ingestTextMock = vi.fn<
        (args: IngestTextArguments) => Promise<void>
      >(async (): Promise<void> => {});
      const authorEntity = new Author();
      const parentText = new Text();
      parentText.slug = "author/book-1";

      const textEntry: LibraryEntry = {
        authorSlug: "author",
        path: "book-1/chapter-1",
        pathParts: ["book-1"],
        provider: "provider",
        textSlug: "chapter-1",
        title: "Chapter 1",
      };

      await service.ingestTextWithLogging(
        {
          ingestText: ingestTextMock,
        },
        {
          authorEntity,
          authorSlug: "author",
          currentText: 2,
          parentTexts: new Map<string, Text>([["author/book-1", parentText]]),
          textEntry,
          totalTexts: 2,
        },
      );

      expect(ingestTextMock).toHaveBeenCalledWith({
        author: authorEntity,
        key: {
          author: "author",
          path: "book-1/chapter-1",
          source: "provider",
        },
        parentText,
        textSlugName: "chapter-1",
        title: "Chapter 1",
      });
      expect(logger.info).toHaveBeenCalledWith(
        "📜 Ingesting text",
        undefined,
        expect.objectContaining({ hierarchy: "book-1 / ", title: "Chapter 1" }),
      );
      expect(logger.info).toHaveBeenCalledWith(
        "📜 Ingested text",
        undefined,
        expect.objectContaining({ hierarchy: "book-1 / ", title: "Chapter 1" }),
      );
    });

    it("logs a text that fails once, with its stack, and goes on", async () => {
      const ingestTextMock = vi.fn<
        (args: IngestTextArguments) => Promise<void>
      >(
        async (): Promise<void> =>
          await Promise.reject(new Error("ingestion failed")),
      );
      const authorEntity = new Author();
      const textEntry: LibraryEntry = {
        authorSlug: "author",
        path: "work",
        pathParts: [],
        provider: "provider",
        textSlug: "work",
        title: "Work",
      };

      await service.ingestTextWithLogging(
        {
          ingestText: ingestTextMock,
        },
        {
          authorEntity,
          authorSlug: "author",
          currentText: 1,
          parentTexts: new Map<string, Text>(),
          textEntry,
          totalTexts: 1,
        },
      );

      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        "📜 Failed processing text",
        expect.stringContaining("Error: ingestion failed\n    at ") as string,
        {
          hierarchy: "",
          position: "author/work",
          provider: "provider",
          title: "Work",
        },
      );
      expect(logger.info).toHaveBeenCalledWith(
        "📜 Ingested text",
        undefined,
        expect.objectContaining({ title: "Work" }),
      );
    });

    it("handles rejected ingestion failures in failure handling", async () => {
      const ingestTextMock = vi
        .fn<(_: IngestTextArguments) => Promise<void>>()
        .mockRejectedValue("ingestion failed");
      const authorEntity = new Author();
      const textEntry: LibraryEntry = {
        authorSlug: "author",
        path: "work",
        pathParts: [],
        provider: "provider",
        textSlug: "work",
        title: "Work",
      };

      await service.ingestTextWithLogging(
        {
          ingestText: ingestTextMock,
        },
        {
          authorEntity,
          authorSlug: "author",
          currentText: 1,
          parentTexts: new Map<string, Text>(),
          textEntry,
          totalTexts: 1,
        },
      );

      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        "📜 Failed processing text",
        "ingestion failed",
        {
          hierarchy: "",
          position: "author/work",
          provider: "provider",
          title: "Work",
        },
      );
    });

    it("uses error message fallback when Error stack is empty", async () => {
      const error = new Error("ingestion failed without stack");
      error.stack = "";

      const ingestTextMock = vi.fn<
        (args: IngestTextArguments) => Promise<void>
      >(async (): Promise<void> => await Promise.reject(error));
      const authorEntity = new Author();
      const textEntry: LibraryEntry = {
        authorSlug: "author",
        path: "work",
        pathParts: [],
        provider: "provider",
        textSlug: "work",
        title: "Work",
      };

      await service.ingestTextWithLogging(
        {
          ingestText: ingestTextMock,
        },
        {
          authorEntity,
          authorSlug: "author",
          currentText: 1,
          parentTexts: new Map<string, Text>(),
          textEntry,
          totalTexts: 1,
        },
      );

      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        "📜 Failed processing text",
        "ingestion failed without stack",
        {
          hierarchy: "",
          position: "author/work",
          provider: "provider",
          title: "Work",
        },
      );
    });
  });
});
