import { useMemo } from "react";

import { useLibraryAuthorCard } from "../../../../../library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card";
import { ERA_LABELS } from "../../../../../library-page/components/library-grid/components/library-author-card/hooks/use-library-author-card/use-library-author-card.constants";

import type { ReaderText } from "../../../../reader.types";
import type { ReaderFact } from "../../reader-header.types";
import type { UseReaderHeaderResult } from "./use-reader-header.types";

// 🧩 Hook

/**
 * Lists the facts a reader's header shows.
 */
export function useReaderHeader(): UseReaderHeaderResult {
  // 🪝 Hooks
  const { formatYears } = useLibraryAuthorCard();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The facts the header shows, each left out when empty. */
    const describeFacts = (text: Readonly<ReaderText>): ReaderFact[] => {
      const { author, printYear } = text;
      const facts: [string, null | string | undefined][] = [
        ["Era", author.era === null ? null : ERA_LABELS[author.era]],
        ["Lived", formatYears(author.startYear, author.endYear)],
        ["Printed", printYear === null ? null : String(printYear)],
        ["Dated", formatYears(text.startYear, text.endYear)],
        ["Province", text.province],
        ["Find spot", text.findSpot],
        ["Material", text.material],
        ["Inscription", text.inscriptionType],
        ["Lines", text.lineCount === null ? null : String(text.lineCount)],
        ["Words", text.wordCount === null ? null : String(text.wordCount)],
      ];

      return facts.flatMap(([label, value]) =>
        value === null || value === undefined || value === ""
          ? []
          : [{ label, value }],
      );
    };

    return { describeFacts };
  }, [formatYears]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
