import {
  useCallback,
  useEffect,
  useRef as useReference,
  useState,
} from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { WordDetail } from "./components/word-detail/word-detail";
import { useWordCard } from "./hooks/use-word-card/use-word-card";
import { getWordCandidates } from "./word-card.utilities";

import type {
  WordCandidate,
  WordCardLookup,
  WordCardToken,
} from "./word-card.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties WordCard accepts.
 */
export interface WordCardProperties {
  className?: string;
  isFocused?: boolean;
  isHighlighted?: boolean;
  /** The history sidebar shows each lookup, so no card opens over the text. */
  isHistoryOpen?: boolean;
  onLookup?: (lookup: WordCardLookup) => void;
  token: WordCardToken;
}

// 🧩 Component

/**
 * A clicked word and the card beside it, which looks the word up the first
 * time the reader opens it: its lemma, form, every translation, and entry link,
 * with every candidate listed when the spelling is ambiguous. A focused word scrolls
 * into view, and a highlighted word is lit up.
 */
export function WordCard(properties: Readonly<WordCardProperties>): ReactNode {
  const { className, isFocused, isHighlighted, onLookup, token } = properties;
  const isSuppressed = properties.isHistoryOpen === true;

  // 🪝 Hooks
  const word = useWordCard();

  const [candidates, setCandidates] = useState<null | WordCandidate[]>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [chosen, setChosen] = useState<null | number>(null);
  const [isOpen, setIsOpen] = useState(false);
  const root = useReference<HTMLDivElement>(null);
  const leaving = useReference<AbortController>(null);

  // 🏗 Setup
  const status = word.describeStatus(candidates, hasFailed);
  const selected = word.chooseCandidate(candidates, chosen);

  // 💪 Handlers
  const handleOpenChange = useCallback(
    (isOpening: boolean): void => {
      setIsOpen(isOpening && !isSuppressed);
      if (!isOpening) {
        return;
      }
      if (candidates !== null) {
        onLookup?.(word.summarizeLookup(candidates, false, chosen));
        return;
      }

      setHasFailed(false);
      const signal = leaving.current?.signal;

      getWordCandidates(token.id, signal).then(
        (found) => {
          setCandidates(found);
          onLookup?.(word.summarizeLookup(found, false, null));
        },
        () => {
          if (signal?.aborted === true) return;

          setHasFailed(true);
          onLookup?.(word.summarizeLookup(null, true, null));
        },
      );
    },
    [candidates, chosen, isSuppressed, leaving, onLookup, token.id, word],
  );

  // ♻️ Lifecycle
  useEffect(() => {
    const controller = new AbortController();

    leaving.current = controller;

    return (): void => {
      controller.abort();
    };
  }, [leaving]);
  useEffect(() => {
    if (isFocused === true) {
      root.current?.scrollIntoView({ block: "center" });
    }
  }, [isFocused, root]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={root}
      className={className}
      data-testid="word-card"
    >
      <Popover
        onOpenChange={handleOpenChange}
        open={isOpen}
      >
        <PopoverTrigger
          {...word.highlightProperties(isHighlighted === true)}
          data-testid="reader-token"
          render={<button type="button" />}
        >
          {token.data}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          data-testid="word-card-content"
          side="bottom"
        >
          {status === null ? null : <p role="status">{status.text}</p>}
          {candidates !== null && candidates.length > 1 ? (
            <ul className="space-y-1">
              {word
                .listReadings(candidates)
                .map(({ candidate, key, position }) => (
                  <li key={key}>
                    <button
                      className="w-full rounded-md p-2 text-left hover:bg-accent"
                      onClick={() => {
                        setChosen(position);
                        onLookup?.(
                          word.summarizeLookup(candidates, false, position),
                        );
                      }}
                      type="button"
                    >
                      {candidate.lemma}, {candidate.description}
                    </button>
                  </li>
                ))}
            </ul>
          ) : null}
          {selected === undefined ? null : (
            <WordDetail
              candidate={selected}
              className="space-y-1"
            />
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
