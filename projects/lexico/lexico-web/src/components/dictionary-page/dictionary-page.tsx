import {
  OpenNoticeRegion,
  QueryBar,
  QueryFailure,
  QueryResults,
} from "@codebase/presentation";

import { LemmaEntry } from "./components/lemma-entry/lemma-entry";
import { NOUN } from "./dictionary-page.constants";
import { useDictionaryFailure } from "./hooks/use-dictionary-failure/use-dictionary-failure";
import { useDictionaryQuery } from "./hooks/use-dictionary-query/use-dictionary-query";
import { useDictionaryReads } from "./hooks/use-dictionary-reads/use-dictionary-reads";

import type { DictionaryCatalog } from "./dictionary-page.types";
import type {
  QueryNavigationOptions,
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
  const { describeFailure } = useDictionaryFailure();
  const { readLevel, toRowsReader } = useDictionaryReads();
  const query = useDictionaryQuery({ catalog, onChange, value });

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
            noun={NOUN}
            onChange={handleChange}
            onTotal={query.onTotal}
            readLevel={readLevel}
            readRows={toRowsReader(catalog)}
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
      </QueryBar>
    </div>
  );
}
