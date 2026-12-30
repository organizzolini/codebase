// PROTOTYPE, throwaway. Question: how should a lexeme read as a table row,
// while staying recognizably the lexeme card? Four options on the existing
// /dictionary route, switchable via `?variant=`:
//   now      today's table, for comparison
//   heading  A: the card's heading is the row's first cell
//   columns  B: every part keeps its column, one line a row
//   entry    C: one line a lexeme, opening into the card's own body
import { ChevronDown, ChevronsDown, ChevronUp } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { cn, TableCell } from "@codebase/presentation";

import { LexemeEtymology } from "../../lexeme-card/components/lexeme-etymology/lexeme-etymology";
import { LexemeForms } from "../../lexeme-card/components/lexeme-forms/lexeme-forms";
import { LexemeMatch } from "../../lexeme-card/components/lexeme-header/components/lexeme-match/lexeme-match";
import { useLexemeHeader } from "../../lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header";
import { LexemePronunciations } from "../../lexeme-card/components/lexeme-pronunciations/lexeme-pronunciations";
import { useClippedCount } from "../../lexeme-card/components/lexeme-translations/hooks/use-clipped-count/use-clipped-count";
import { LexemeTranslations } from "../../lexeme-card/components/lexeme-translations/lexeme-translations";
import { useLexemeWords } from "../../lexeme-card/hooks/use-lexeme-words/use-lexeme-words";
import { LemmaEntry } from "../components/lemma-entry/lemma-entry";
import { useFormLoader } from "../hooks/use-form-loader/use-form-loader";

import type { LexemeResult } from "../../lexeme-card/lexeme-card.types";
import type { ReactNode } from "react";

export const VARIANTS = {
  now: "Now: today's table",
  heading: "A: Card heading",
  columns: "B: One-line columns",
  entry: "C: Opens into the card",
} as const;
export type Variant = keyof typeof VARIANTS;

export function toVariant(value: unknown): Variant {
  return typeof value === "string" && value in VARIANTS
    ? (value as Variant)
    : "heading";
}

/** Parts the row's heading says, so they need no column of their own. */
const IN_HEADING = new Set(["principal-parts", "inflection"]);

interface Header {
  name: string;
  slug: string;
}

export function toHeaders(
  variant: Variant,
  headers: readonly Header[],
): readonly Header[] {
  if (variant === "heading") {
    return headers.filter(({ slug }) => !IN_HEADING.has(slug));
  }
  if (variant === "entry") return headers.slice(0, 1);
  return headers;
}

/** Undoes the tint a row takes from any open control inside it. */
export const TABLE_CLASS =
  "[&_tr:has(>th[scope=row]):not(:hover)]:bg-transparent!";

interface RowProperties {
  columns: readonly string[];
  result: LexemeResult;
}

export function VariantCells({
  variant,
  ...row
}: RowProperties & { variant: Variant }): ReactNode {
  if (variant === "heading") return <HeadingRow {...row} />;
  if (variant === "columns") return <ColumnsRow {...row} />;
  if (variant === "entry") return <EntryRow {...row} />;
  return (
    <LemmaEntry
      layout="table"
      {...row}
    />
  );
}

function useDescribed({
  columns,
  result,
}: RowProperties): Record<
  "details" | "inflection" | "partOfSpeech" | "title",
  string
> {
  const { describePartOfSpeech } = useLexemeWords();
  const { describeInflection } = useLexemeHeader();
  const inflection = describeInflection(result.partOfSpeech, result.inflection);
  const partOfSpeech = describePartOfSpeech(result.partOfSpeech);
  const hasParts =
    columns.includes("principal-parts") && result.principalParts.length > 0;
  return {
    details: [
      partOfSpeech,
      ...(columns.includes("inflection") ? inflection : []),
    ].join(", "),
    inflection: inflection.join(", "),
    partOfSpeech,
    title: hasParts ? result.principalParts.join(", ") : result.lemma,
  };
}

// ---------------------------------------------------------------- A: heading

function HeadingRow(row: RowProperties): ReactNode {
  const { columns, result } = row;
  const { details, title } = useDescribed(row);
  return (
    <>
      <th
        className="w-2/5 min-w-40 py-2.5 pe-4 text-left align-top"
        scope="row"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="leading-5 font-medium">{title}</div>
            <div className="leading-5 font-normal text-muted-foreground">
              {details}
            </div>
          </div>
          {result.match && (
            <LexemeMatch
              className="-my-1 text-muted-foreground max-md:hidden"
              match={result.match}
            />
          )}
        </div>
      </th>
      {columns
        .filter((column) => !IN_HEADING.has(column))
        .map((column) => (
          <TableCell
            key={column}
            className="py-2.5 align-top whitespace-normal"
          >
            {column === "translations" ? (
              <PlainTranslations translations={result.translations} />
            ) : (
              <OtherPart
                column={column}
                result={result}
              />
            )}
          </TableCell>
        ))}
    </>
  );
}

/** The card's list and "+n more", without the divider a cell needs none of. */
function PlainTranslations({
  translations,
}: {
  translations: string[];
}): ReactNode {
  const { countClipped } = useClippedCount();
  const [isOpen, setIsOpen] = useState(false);
  const [clipped, setClipped] = useState(0);
  const measure = useCallback(
    (node: HTMLUListElement | null) => {
      const observer = new ResizeObserver(() => {
        setClipped(node === null ? 0 : countClipped(node));
      });
      if (node !== null) observer.observe(node);
      return () => {
        observer.disconnect();
      };
    },
    [countClipped],
  );
  if (translations.length === 0) return <Nothing />;
  const Caret = isOpen ? ChevronUp : ChevronsDown;
  return (
    <div className="flex min-w-44 items-start gap-3 max-md:flex-col max-md:gap-1">
      <ul
        ref={measure}
        className={cn(
          "min-w-0 flex-1 list-disc pl-5 leading-5",
          !isOpen && "max-h-10 overflow-hidden",
        )}
      >
        {translations.map((translation) => (
          <li key={translation}>{translation}</li>
        ))}
      </ul>
      {clipped > 0 && (
        <button
          className="flex shrink-0 cursor-pointer items-center gap-1.5 text-xs leading-5 whitespace-nowrap text-muted-foreground hover:text-foreground max-md:pl-5"
          onClick={() => {
            setIsOpen(!isOpen);
          }}
          type="button"
        >
          {isOpen ? "Show less" : `+${String(clipped)} more`}
          <Caret className="size-4" />
        </button>
      )}
    </div>
  );
}

function Nothing(): ReactNode {
  return <span className="text-muted-foreground">—</span>;
}

/** Parts the default selection leaves out. */
function OtherPart({
  column,
  result,
}: {
  column: string;
  result: LexemeResult;
}): ReactNode {
  const { loadForms } = useFormLoader();
  if (column === "frequency") {
    return (
      <span className="tabular-nums">
        {result.frequency?.toLocaleString("en-US") ?? <Nothing />}
      </span>
    );
  }
  if (column === "etymology") {
    return result.etymology ? (
      <p className="line-clamp-2 min-w-48 leading-5">{result.etymology}</p>
    ) : (
      <Nothing />
    );
  }
  if (column === "pronunciation") {
    return result.pronunciations.length === 0 ? (
      <Nothing />
    ) : (
      <dl className="leading-5">
        {result.pronunciations.map(({ phonetic, variant }) => (
          <div
            key={variant}
            className="flex gap-2 whitespace-nowrap"
          >
            <dd>{phonetic}</dd>
            <dt className="text-xs leading-5 text-muted-foreground">
              {variant}
            </dt>
          </div>
        ))}
      </dl>
    );
  }
  if (column === "inflected-forms") {
    return (
      <LexemeForms
        className="-mt-1 min-w-40"
        lexemeId={result.id}
        loadForms={loadForms}
        partOfSpeech={result.partOfSpeech}
      />
    );
  }
  return <Nothing />;
}

// ---------------------------------------------------------------- B: columns

function ColumnsRow(row: RowProperties): ReactNode {
  const { columns, result } = row;
  const { inflection, partOfSpeech } = useDescribed(row);
  const [isOpen, setIsOpen] = useState(false);
  const line = isOpen ? "leading-5" : "truncate leading-5";
  return (
    <>
      <th
        className="py-1.5 pe-4 text-left align-top whitespace-nowrap"
        scope="row"
      >
        <div className="flex items-center gap-2 leading-5">
          <span className="font-medium">{result.lemma}</span>
          <span className="font-normal text-muted-foreground">
            {partOfSpeech}
          </span>
          {result.match && (
            <LexemeMatch
              className="-my-1.5 ms-auto text-muted-foreground"
              match={result.match}
            />
          )}
        </div>
      </th>
      {columns.map((column) => (
        <TableCell
          key={column}
          className={cn(
            "py-1.5 align-top whitespace-normal",
            column === "translations" && "w-full",
          )}
        >
          {column === "principal-parts" && (
            <div className={cn(line, "w-52")}>
              {result.principalParts.join(", ")}
            </div>
          )}
          {column === "inflection" && (
            <div className={cn(line, "w-48 text-muted-foreground")}>
              {inflection}
            </div>
          )}
          {column === "translations" &&
            (result.translations.length === 0 ? (
              <Nothing />
            ) : (
              <button
                className="grid w-full min-w-64 cursor-pointer grid-cols-[minmax(0,1fr)_auto] gap-2 text-left"
                onClick={() => {
                  setIsOpen(!isOpen);
                }}
                type="button"
              >
                {isOpen ? (
                  <ol className="list-decimal pl-5 leading-5">
                    {result.translations.map((translation) => (
                      <li key={translation}>{translation}</li>
                    ))}
                  </ol>
                ) : (
                  <span className={line}>{result.translations.join("; ")}</span>
                )}
                {isOpen ? (
                  <ChevronUp className="size-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="size-4 text-muted-foreground" />
                )}
              </button>
            ))}
          {!IN_HEADING.has(column) && column !== "translations" && (
            <OtherPart
              column={column}
              result={result}
            />
          )}
        </TableCell>
      ))}
    </>
  );
}

// ------------------------------------------------------------------ C: entry

function EntryRow(row: RowProperties): ReactNode {
  const { columns, result } = row;
  const { details, title } = useDescribed(row);
  const { loadForms } = useFormLoader();
  const [isOpen, setIsOpen] = useState(false);
  const Caret = isOpen ? ChevronUp : ChevronDown;
  return (
    <th
      className="p-0 text-left font-normal"
      scope="row"
    >
      <div className="relative flex items-start gap-3 py-2 pe-2">
        <div className="grid min-w-0 flex-1 gap-x-6 leading-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="min-w-0">
            <span className="font-medium">{title}</span>{" "}
            <span className="text-muted-foreground">{details}</span>
          </div>
          <div className="truncate text-muted-foreground">
            {!isOpen && columns.includes("translations")
              ? result.translations.join("; ")
              : null}
          </div>
        </div>
        {result.match && (
          <LexemeMatch
            className="relative z-1 -my-1 text-muted-foreground max-md:hidden"
            match={result.match}
          />
        )}
        <button
          aria-label={`Details of ${result.lemma}`}
          aria-expanded={isOpen}
          className="flex h-5 cursor-pointer items-center text-muted-foreground after:absolute after:inset-0"
          onClick={() => {
            setIsOpen(!isOpen);
          }}
          type="button"
        >
          <Caret className="size-4" />
        </button>
      </div>
      {isOpen && (
        <div className="max-w-2xl space-y-1 pe-2 pb-3">
          {columns.includes("translations") &&
            result.translations.length > 0 && (
              <LexemeTranslations translations={result.translations} />
            )}
          <LexemeForms
            lexemeId={result.id}
            loadForms={loadForms}
            partOfSpeech={result.partOfSpeech}
          />
          {columns.includes("pronunciation") && (
            <LexemePronunciations pronunciations={result.pronunciations} />
          )}
          {columns.includes("etymology") && (
            <LexemeEtymology etymology={result.etymology} />
          )}
        </div>
      )}
    </th>
  );
}

// ----------------------------------------------------------------- switcher

export function PrototypeSwitcher({
  onChange,
  variant,
}: {
  onChange: (variant: Variant) => void;
  variant: Variant;
}): ReactNode {
  const keys = Object.keys(VARIANTS) as Variant[];
  const step = useCallback(
    (by: number) => {
      const next = (keys.indexOf(variant) + by + keys.length) % keys.length;
      onChange(keys[next] ?? "now");
    },
    [keys, onChange, variant],
  );
  useEffect(() => {
    const listen = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable], [role=menu]")) {
        return;
      }
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    };
    globalThis.addEventListener("keydown", listen);
    return () => {
      globalThis.removeEventListener("keydown", listen);
    };
  }, [step]);
  return (
    <div className="fixed bottom-4 max-md:bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-amber-300 p-1 text-sm font-medium whitespace-nowrap text-black shadow-xl">
      <button
        aria-label="Previous variant"
        className="size-8 cursor-pointer rounded-full hover:bg-black/10"
        onClick={() => {
          step(-1);
        }}
        type="button"
      >
        ←
      </button>
      <span className="min-w-44 text-center">{VARIANTS[variant]}</span>
      <button
        aria-label="Next variant"
        className="size-8 cursor-pointer rounded-full hover:bg-black/10"
        onClick={() => {
          step(1);
        }}
        type="button"
      >
        →
      </button>
    </div>
  );
}
