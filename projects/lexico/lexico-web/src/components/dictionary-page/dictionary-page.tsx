import {
  cn,
  OpenNoticeRegion,
  QueryBar,
  QueryFailure,
  QueryResults,
  TableCell,
} from "@codebase/presentation";

import { LexemeMatch } from "../lexeme-card/components/lexeme-header/components/lexeme-match/lexeme-match";
import { useLexemeSections } from "../lexeme-card/components/lexeme-sections/hooks/use-lexeme-sections/use-lexeme-sections";
import { LexemeSections } from "../lexeme-card/components/lexeme-sections/lexeme-sections";
import { useLexemeWords } from "../lexeme-card/hooks/use-lexeme-words/use-lexeme-words";
import { LexemeCard } from "../lexeme-card/lexeme-card";

import { LemmaHeading } from "./components/lemma-heading/lemma-heading";
import { NOUN } from "./dictionary-page.constants";
import { useDictionaryFailure } from "./hooks/use-dictionary-failure/use-dictionary-failure";
import { useDictionaryQuery } from "./hooks/use-dictionary-query/use-dictionary-query";
import { useDictionaryReads } from "./hooks/use-dictionary-reads/use-dictionary-reads";
import { useFormLoader } from "./hooks/use-form-loader/use-form-loader";
import { useLemmaCells } from "./hooks/use-lemma-cells/use-lemma-cells";

import type { LexemeResult } from "../lexeme-card/lexeme-card.types";
import type { DictionaryCatalog } from "./dictionary-page.types";
import type {
  QueryNavigationOptions,
  QueryResultsDetail,
  QueryState,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the DictionaryPage component.
 */
export interface DictionaryPageProperties {
  catalog: DictionaryCatalog;
  className?: string;
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  value: QueryState;
}

// 🧩 Component

/**
 * Renders the query bar over one table, or cards, of the lemmas it describes, under lazy headings when grouped.
 */
export function DictionaryPage(
  properties: Readonly<DictionaryPageProperties>,
): ReactNode {
  const { catalog, className, onChange, value } = properties;

  // 🪝 Hooks
  const { listSections } = useLexemeSections();
  const { describePartOfSpeech } = useLexemeWords();
  const { loadForms } = useFormLoader();
  const { describeFailure } = useDictionaryFailure();
  const { readLevel, toRowsReader } = useDictionaryReads();
  const query = useDictionaryQuery({ catalog, onChange, value });
  const { hasTranslationsCell, toCells, toLine } = useLemmaCells(query);

  // 🏗 Setup
  const { columns, handleChange, shown, unknownError } = query;
  const parts = new Set(columns);
  const detail: QueryResultsDetail<LexemeResult> = {
    // Lemmas repeat, so the part of speech tells their carets apart.
    nameOf: ({ lemma, partOfSpeech }) =>
      `${lemma}, ${describePartOfSpeech(partOfSpeech)}`,
    render: (result) =>
      listSections(result, parts).length === 0 ? undefined : (
        <LexemeSections
          className="max-w-2xl"
          loadForms={loadForms}
          parts={parts}
          result={result}
        />
      ),
    renderEnd: ({ match }) =>
      match && (
        <LexemeMatch
          // Keeps the icons from making the row taller than its line.
          className="-my-1 text-muted-foreground"
          match={match}
        />
      ),
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="dictionary-page"
    >
      <QueryBar
        catalog={catalog}
        onChange={handleChange}
        onCollapseAll={query.collapseAll}
        onExpandAll={query.expandAll}
        total={query.total}
        value={shown}
      >
        <OpenNoticeRegion notice={query.notice} />
        {unknownError ? (
          <QueryFailure
            className="mt-4"
            error={unknownError}
            {...describeFailure(unknownError)}
          />
        ) : (
          <QueryResults
            cardMinimumWidth="18rem"
            catalog={catalog}
            className="mt-4"
            columns={query.headers}
            depth={query.depth}
            describeFailure={describeFailure}
            detail={detail}
            noun={NOUN}
            onChange={handleChange}
            onTotal={query.onTotal}
            readLevel={readLevel}
            readRows={toRowsReader(catalog)}
            renderCard={(result) => (
              <LexemeCard
                loadForms={loadForms}
                parts={parts}
                result={result}
              />
            )}
            renderCells={(result, isOpen) => (
              <>
                <th
                  className={cn(
                    "p-2 text-left font-normal",
                    // No least width, so a phone's translations are cut off.
                    hasTranslationsCell ? "w-2/5" : "w-full max-w-0",
                  )}
                  scope="row"
                >
                  <LemmaHeading
                    columns={columns}
                    result={result}
                    translations={toLine(result, isOpen)}
                  />
                </th>
                {toCells(result, isOpen).map(({ slug, text }) => (
                  <TableCell
                    key={slug}
                    className={cn(
                      slug === "translations" &&
                        "w-3/5 max-w-0 truncate text-muted-foreground",
                    )}
                  >
                    {text}
                  </TableCell>
                ))}
              </>
            )}
            results={query.results}
            rowKey={(result) => result.id}
            value={shown}
          />
        )}
      </QueryBar>
    </div>
  );
}
