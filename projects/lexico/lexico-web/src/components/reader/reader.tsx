import { HistoryIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@codebase/presentation";

import { FontSizeControl } from "./components/font-size-control/font-size-control";
import { ReaderHeader } from "./components/reader-header/reader-header";
import { ReaderHint } from "./components/reader-hint/reader-hint";
import { ReaderHistory } from "./components/reader-history/reader-history";
import { ReaderLines } from "./components/reader-lines/reader-lines";
import { ReaderNavigation } from "./components/reader-navigation/reader-navigation";
import { useFontSize } from "./hooks/use-font-size/use-font-size";
import { useReaderHistory } from "./hooks/use-reader-history/use-reader-history";
import { DEFAULT_FONT_SIZE, FONT_SIZE_CLASSES } from "./reader.constants";

import type { FontSize, ReaderFocus, ReaderText } from "./reader.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties Reader accepts.
 */
export interface ReaderProperties {
  className?: string;
  line?: number | undefined;
  text: ReaderText;
}

// 🧩 Component

/**
 * One text laid out for reading: header, controls, lines, and adjacent texts,
 * as cells of the page's grid, beside the history sidebar.
 */
export function Reader(properties: Readonly<ReaderProperties>): ReactNode {
  const { className, line, text } = properties;

  // 🪝 Hooks
  const { readFontSize, writeFontSize } = useFontSize();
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
    <div
      className={className}
      data-testid="reader"
    >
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
    </div>
  );
}
