import { createFileRoute } from "@tanstack/react-router";
import { HistoryIcon } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef as useReference,
  useState,
} from "react";

import { Button, useSidebar } from "@codebase/presentation";

import { FontSizeControl } from "../components/reader/font-size-control/font-size-control";
import {
  DEFAULT_FONT_SIZE,
  FONT_SIZE_CLASSES,
} from "../components/reader/font-size-control/font-size-control.constants";
import { ReaderHeader } from "../components/reader/reader-header/reader-header";
import { ReaderHint } from "../components/reader/reader-hint/reader-hint";
import { ReaderHistory } from "../components/reader/reader-history/reader-history";
import { ReaderLines } from "../components/reader/reader-lines/reader-lines";
import { readerSearchSchema } from "../components/reader/reader-lines/reader-lines-api.constants";
import { getText } from "../components/reader/reader-lines/reader-lines.constants";
import { failNotFound } from "../components/reader/reader-lines/reader-lines.utilities";
import { ReaderNavigation } from "../components/reader/reader-navigation/reader-navigation";
import { useFontSize } from "../hooks/reader/use-font-size/use-font-size";
import { useReaderHistory } from "../hooks/reader/use-reader-history/use-reader-history";

import type { FontSize } from "../components/reader/font-size-control/font-size-control.types";
import type {
  ReaderFocus,
  ReaderSearch,
  ReaderText,
} from "../components/reader/reader-lines/reader-lines.types";
import type { ReactNode } from "react";

// 🧭 Route

/** Reads one text line by line, from the line a URL names. */
export const Route = createFileRoute("/texts/$slug")({
  component: TextsSlugPage,
  head: ({ loaderData }) => {
    const work =
      loaderData === undefined
        ? "a Latin text"
        : `${loaderData.title} by ${loaderData.author.name}`;

    return {
      meta: [
        {
          title:
            loaderData === undefined
              ? "Lexico - Reader"
              : `Lexico - ${loaderData.author.name}: ${loaderData.title}`,
        },
        {
          content: `Read ${work} in Latin, line by line, with every word a click away from its dictionary entry`,
          name: "description",
        },
      ],
    };
  },
  loader: async ({
    deps,
    params: parameters,
  }: {
    deps: ReaderSearch;
    params: { slug: string };
  }) =>
    (await getText({ data: { line: deps.line, slug: parameters.slug } })) ??
    failNotFound(),
  loaderDeps: ({ search }: { search: ReaderSearch }) => ({ line: search.line }),
  validateSearch: readerSearchSchema,
});

// 🧩 Component

/**
 * One text laid out for reading: header, controls, lines, and adjacent texts,
 * as cells of the page's grid, beside the history sidebar.
 */
function Reader(properties: Readonly<{ text: ReaderText }>): ReactNode {
  const { text } = properties;

  // 🪝 Hooks
  const { readFontSize, writeFontSize } = useFontSize();
  const { line } = Route.useSearch();
  const [fontSize, setFontSize] = useState<FontSize>(DEFAULT_FONT_SIZE);
  const [focus, setFocus] = useState<null | ReaderFocus>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const { clear, entries, handleFocusEntry, handleLookup, handleOpenEntry } =
    useReaderHistory({ setFocus, text });

  // 🏗 Setup

  // 💪 Handlers
  const handleFontSize = useCallback(
    (size: FontSize): void => {
      setFontSize(size);
      writeFontSize(size);
    },
    [writeFontSize],
  );

  const handleCloseHistory = useCallback((): void => {
    setIsHistoryOpen(false);
    setFocus(null);
  }, []);

  const handleToggleHistory = useCallback((): void => {
    setIsHistoryOpen((isOpen) => !isOpen);
    setFocus(null);
  }, []);

  // ♻️ Lifecycle
  useEffect(() => {
    setFontSize(readFontSize() ?? DEFAULT_FONT_SIZE);
  }, [readFontSize]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      <div className="mx-auto w-full min-w-0 max-w-4xl space-y-4">
        <ReaderHeader text={text} />
        <div className="flex items-center justify-between gap-2">
          <FontSizeControl
            className="flex gap-2"
            onChange={handleFontSize}
            size={fontSize}
          />
          <Button
            aria-expanded={isHistoryOpen}
            onClick={handleToggleHistory}
            variant="outline"
          >
            <HistoryIcon aria-hidden="true" />
            History
          </Button>
        </div>
        <ReaderHint />
        <ReaderLines
          key={`${text.slug}:${String(line)}`}
          anchor={line}
          className={`font-serif ${FONT_SIZE_CLASSES[fontSize]}`}
          focus={focus}
          initial={text.lines}
          isHistoryOpen={isHistoryOpen}
          onLookup={handleLookup}
          slug={text.slug}
        />
        <ReaderNavigation
          next={text.nextText}
          previous={text.previousText}
        />
      </div>
      <ReaderHistory
        className="sticky top-4 col-start-2 row-span-2 row-start-1 h-[calc(100svh-2rem)]"
        currentSlug={text.slug}
        entries={entries}
        isOpen={isHistoryOpen}
        onClear={clear}
        onClose={handleCloseHistory}
        onFocusEntry={handleFocusEntry}
        onOpenEntry={handleOpenEntry}
      />
    </>
  );
}

/**
 * The reader page on a neutral surface, which collapses the application
 * sidebar while it is open and starts over whenever the route opens another text.
 */
function TextsSlugPage(): ReactNode {
  const text = Route.useLoaderData();

  // 🪝 Hooks
  const { open, setOpen } = useSidebar();
  const sidebar = useReference({ open, setOpen });

  // ♻️ Lifecycle
  useEffect(() => {
    sidebar.current = { open, setOpen };
  });
  // The page reads best without the navigation beside it, so it folds the
  // sidebar away on arrival and puts it back as the reader leaves.
  useEffect(() => {
    const wasOpen = sidebar.current.open;

    sidebar.current.setOpen(false);

    return (): void => {
      sidebar.current.setOpen(wasOpen);
    };
  }, [sidebar]);

  // 🎨 Markup
  return (
    // A warm paper surface in the light theme and the neutral near-black
    // background in the dark one, so the page follows the theme on <html>.
    <section className="-m-4 grid min-h-svh grid-cols-[minmax(0,1fr)_auto] content-start items-start gap-y-4 bg-amber-50 p-4 text-foreground md:-ml-2 md:pl-2 dark:bg-background">
      <h1 className="mx-auto w-full max-w-4xl text-center text-3xl font-bold">
        {text.title}
        <span className="sr-only"> by {text.author.name}</span>
      </h1>
      <Reader
        key={text.slug}
        text={text}
      />
    </section>
  );
}
