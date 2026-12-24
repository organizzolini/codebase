import {
  OpenNoticeRegion,
  QueryBar,
  QueryFailure,
  QueryResults,
} from "@codebase/presentation";

import { LemmaEntry } from "./components/lemma-entry/lemma-entry";
import { NOUN } from "./dictionary-page.constants";
import {
  describeFailure,
  readLevel,
  readRows,
} from "./dictionary-page.utilities";
import { useDictionaryQuery } from "./hooks/use-dictionary-query/use-dictionary-query";

import type { LexemeResult } from "../lexeme-card/lexeme-card.types";
import type {
  QueryCatalog,
  QueryNavigationOptions,
  QueryResultsAhead,
  QueryState,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the DictionaryPage component.
 */
export interface DictionaryPageProperties {
  /** What was read before the page, which its first drawing shows. */
  ahead?: QueryResultsAhead<LexemeResult> | undefined;
  catalog: QueryCatalog;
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
  const { ahead, catalog, className, onChange, value } = properties;

  // 🪝 Hooks
  const query = useDictionaryQuery({ ahead, catalog, onChange, value });

  // 🏗 Setup
  const { columns, handleChange, shown, unknownError } = query;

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
        icons={false}
        onChange={handleChange}
        onCollapseAll={query.collapseAll}
        onExpandAll={query.expandAll}
        total={query.total}
        value={shown}
      />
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
          depth={shown.grouping?.levels?.length ?? 0}
          describeFailure={describeFailure}
          noun={NOUN}
          onChange={handleChange}
          onTotal={query.onTotal}
          readLevel={readLevel}
          readRows={readRows}
          renderCard={(result) => (
            <LemmaEntry
              columns={columns}
              layout="list"
              result={result}
            />
          )}
          renderCells={(result) => (
            <LemmaEntry
              columns={columns}
              layout="table"
              result={result}
            />
          )}
          results={query.results}
          rowKey={(result) => result.id}
          value={shown}
        />
      )}
    </div>
  );
}
