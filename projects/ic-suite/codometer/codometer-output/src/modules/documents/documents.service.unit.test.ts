import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { captureOutput, createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DocumentsService } from "./documents.service";

import type { DocumentMarkers } from "./documents.types";

const MARKERS: DocumentMarkers = {
  end: "<!-- report:end -->",
  start: "<!-- report:start -->",
};

const OTHER_MARKERS: DocumentMarkers = {
  end: "<!-- other:end -->",
  start: "<!-- other:start -->",
};

describe(DocumentsService, () => {
  let service: DocumentsService;
  let logger: LoggerService;

  /** A throwaway directory that cleans itself up after the suite. */
  function makeDirectory(): string {
    const directory = createTemporaryDirectory("output");
    return directory;
  }

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(DocumentsService);

    service = instance;
    logger = await module.resolve(LoggerService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DocumentsService);

    expect(instance).toBeInstanceOf(DocumentsService);
  });

  describe("wrap", () => {
    it("puts the body between the markers", () => {
      expect(service.wrap("body", MARKERS)).toBe(
        "<!-- report:start -->\nbody\n<!-- report:end -->",
      );
    });
  });

  describe("splice", () => {
    const section = "<!-- report:start -->\nbody\n<!-- report:end -->";

    it("appends the section to a document that has none", () => {
      expect(service.splice("## Summary\n\nProse.", section, MARKERS)).toBe(
        `## Summary\n\nProse.\n\n${section}`,
      );
    });

    it("replaces an existing section in place", () => {
      const first = service.splice("## Summary", section, MARKERS);
      const replacement = section.replace("body", "fresher body");

      expect(service.splice(first, replacement, MARKERS)).toBe(
        `## Summary\n\n${replacement}`,
      );
    });

    it("is idempotent", () => {
      const once = service.splice("## Summary", section, MARKERS);

      expect(service.splice(once, section, MARKERS)).toBe(once);
    });

    it("replaces the whole section when a name inside holds its markers", () => {
      const named = service.wrap(
        "`<!-- report:start --> <!-- report:end -->` tail",
        MARKERS,
      );
      const document = `## Summary\n\nOn <!-- report:start --> lines.\n\n${named}\n\n## Footer`;

      expect(service.splice(document, section, MARKERS)).toBe(
        `## Summary\n\nOn <!-- report:start --> lines.\n\n${section}\n\n## Footer`,
      );
    });

    it("finds markers on lines that end as a forge saves them", () => {
      const document = `Prose.\r\n\r\n${section.replaceAll("\n", "\r\n")}\r\n\r\nMore.`;

      expect(service.splice(document, section, MARKERS)).toBe(
        `Prose.\n\n${section}\n\nMore.`,
      );
    });

    it.each([
      ["indented", "  <!-- report:start -->", "\t<!-- report:end -->"],
      ["trailed by spaces", "<!-- report:start -->  ", "<!-- report:end -->\t"],
      [
        "both, with CRLF",
        " <!-- report:start --> \r",
        " <!-- report:end --> \r",
      ],
    ])(
      "replaces a section whose markers are %s, and again changes nothing",
      (_case, start, end) => {
        const document = `Prose.\n\n${start}\nold\n${end}\n\nMore.`;
        const once = service.splice(document, section, MARKERS);

        expect(once).toBe(`Prose.\n\n${section}\n\nMore.`);
        expect(service.splice(once, section, MARKERS)).toBe(once);
      },
    );

    it("keeps prose written after the section", () => {
      const document = `## Summary\n\n${section}\n\n## Footer`;

      expect(service.splice(document, section, MARKERS)).toContain("## Footer");
    });

    it("handles an empty document", () => {
      expect(service.splice("", section, MARKERS)).toBe(section);
    });

    it("leaves another report's section alone", () => {
      const other = service.wrap("elsewhere", OTHER_MARKERS);
      const document = service.splice(other, section, MARKERS);

      expect(document).toContain("elsewhere");
      expect(document).toContain("body");
    });
  });

  describe("emit", () => {
    it("warns, and still writes, when the section is over its limit", async () => {
      const output = path.join(makeDirectory(), "section.md");
      const length = service.wrap("body", MARKERS).length;

      await service.emit({
        body: "body",
        destination: { markdown: undefined, output },
        label: "report",
        markers: MARKERS,
        maximumCharacters: length - 1,
      });

      expect(logger.warn).toHaveBeenCalledExactlyOnceWith(
        "📝 Exceeded the character limit of a report",
        undefined,
        { label: "report", length, maximumCharacters: length - 1 },
      );
      expect(readFileSync(output, "utf8")).toContain("body");
      vi.mocked(logger.warn).mockClear();
    });

    it("says nothing of a section that just fits", async () => {
      const length = service.wrap("body", MARKERS).length;

      await service.emit({
        body: "body",
        destination: {
          markdown: undefined,
          output: path.join(makeDirectory(), "section.md"),
        },
        label: "report",
        markers: MARKERS,
        maximumCharacters: length,
      });

      expect(logger.warn).not.toHaveBeenCalled();
    });

    it("prints the wrapped section when given no destination", async () => {
      const output = captureOutput();

      await service.emit({
        body: "## Heading\n\ncontent",
        destination: { markdown: undefined, output: undefined },
        label: "stand-in",
        markers: MARKERS,
      });
      const printed = output.stdout();

      expect(printed).toContain("<!-- report:start -->");
      expect(printed).toContain("## Heading");
      expect(logger.debug).toHaveBeenCalledWith(
        "🖨️ Printed the report to standard output",
        undefined,
        { label: "stand-in" },
      );
    });

    it("writes the section on its own to an output file", async () => {
      const output = path.join(makeDirectory(), "section.md");

      await service.emit({
        body: "## Heading\n\ncontent",
        destination: { markdown: undefined, output },
        label: "stand-in",
        markers: MARKERS,
      });

      expect(readFileSync(output, "utf8")).toContain("<!-- report:end -->");
      expect(logger.info).toHaveBeenCalledWith("📝 Wrote a report", undefined, {
        label: "stand-in",
        path: output,
      });
    });

    it("writes an empty output file, and still splices the section, when there is nothing to report", async () => {
      const output = path.join(makeDirectory(), "section.md");
      const markdown = path.join(makeDirectory(), "document.md");

      await service.emit({
        body: "nothing",
        destination: { markdown, output },
        isEmptyOutput: true,
        label: "stand-in",
        markers: MARKERS,
      });

      expect(readFileSync(output, "utf8")).toBe("");
      expect(readFileSync(markdown, "utf8")).toContain("nothing");
    });

    it("splices into a document, keeping the prose around it", async () => {
      const markdown = path.join(makeDirectory(), "document.md");
      writeFileSync(markdown, "## Summary\n\nProse.\n", "utf8");

      await service.emit({
        body: "## Heading\n\ncontent",
        destination: { markdown, output: undefined },
        label: "stand-in",
        markers: MARKERS,
      });

      const written = readFileSync(markdown, "utf8");

      expect(written).toContain("## Summary");
      expect(written.indexOf("## Summary")).toBeLessThan(
        written.indexOf("## Heading"),
      );
      expect(logger.info).toHaveBeenCalledWith(
        "📝 Spliced a report",
        undefined,
        { label: "stand-in", path: markdown },
      );
    });

    it("replaces rather than appends on a second run", async () => {
      const markdown = path.join(makeDirectory(), "document.md");
      writeFileSync(markdown, "## Summary\n", "utf8");

      await service.emit({
        body: "## Heading\n\ncontent",
        destination: { markdown, output: undefined },
        label: "stand-in",
        markers: MARKERS,
      });
      await service.emit({
        body: "## Heading\n\nfresher",
        destination: { markdown, output: undefined },
        label: "stand-in",
        markers: MARKERS,
      });

      const written = readFileSync(markdown, "utf8");

      expect(written.split("<!-- report:start -->")).toHaveLength(2);
      expect(written).toContain("fresher");
    });

    it("creates a document that does not exist yet", async () => {
      const markdown = path.join(makeDirectory(), "document.md");

      await service.emit({
        body: "## Heading\n\ncontent",
        destination: { markdown, output: undefined },
        label: "stand-in",
        markers: MARKERS,
      });

      expect(readFileSync(markdown, "utf8")).toContain("## Heading");
    });

    it("writes both destinations when both are given", async () => {
      const directory = makeDirectory();
      const markdown = path.join(directory, "document.md");
      const output = path.join(directory, "section.md");

      await service.emit({
        body: "## Heading\n\ncontent",
        destination: { markdown, output },
        label: "stand-in",
        markers: MARKERS,
      });

      expect(readFileSync(markdown, "utf8")).toContain("## Heading");
      expect(readFileSync(output, "utf8")).toContain("## Heading");
    });
  });
});
