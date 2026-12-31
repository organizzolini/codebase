import { Fragment } from "react";

import {
  OpenNoticeRegion,
  QueryBar,
  QueryFailure,
  QueryResults,
} from "@codebase/presentation";

import { useQueryFailure } from "../dictionary-page/hooks/use-query-failure/use-query-failure";

import { LibraryHighlight } from "./components/library-highlight/library-highlight";
import { LibraryTextEntry } from "./components/library-text-entry/library-text-entry";
import { useLibraryQuery } from "./hooks/use-library-query/use-library-query";
import { useLibraryReads } from "./hooks/use-library-reads/use-library-reads";
import { useLibraryValues } from "./hooks/use-library-values/use-library-values";
import { LIBRARY_NOUN } from "./library-page.constants";

import type { LibraryCatalog } from "./library-page.types";
import type {
  QueryHeading,
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LibraryPage component.
 */
export interface LibraryPageProperties {
  catalog: LibraryCatalog;
  className?: string;
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  value: QueryState;
}

// 🧩 Component

/**
 * Renders the query bar over the texts it describes, under lazy headings of their authors and works unless grouped otherwise.
 */
export function LibraryPage(
  properties: Readonly<LibraryPageProperties>,
): ReactNode {
  const { catalog, className, onChange, value } = properties;
  const { attributes } = catalog;

  // 🪝 Hooks
  const { describeFailure } = useQueryFailure();
  const { readFacet, readRows } = useLibraryReads();
  const { findMatches, toValueText } = useLibraryValues();
  const query = useLibraryQuery({ catalog, onChange, value });

  // 🏗 Setup
  const { handleChange, searches, shown, unknownError } = query;

  // 💪 Handlers
  const renderName = ({ filter, name }: QueryHeading): ReactNode => {
    const [field = "", slug] = filter.split("/");
    // "Other" is what no value heads, not a name that a search looks in.
    const matches = slug === "other" ? [] : findMatches(field, name, searches);

    return (
      <LibraryHighlight
        field={field}
        matches={matches}
        value={name}
      />
    );
  };
  // Unlabelled, as a name, an era and years each say what they are.
  const renderProperties = (heading: QueryHeading): ReactNode => {
    const facts = (heading.properties ?? [])
      .map((property) => ({
        slug: property.slug,
        text: toValueText(property, attributes),
      }))
      .filter(({ text }) => text !== "");

    return facts.length === 0 ? null : (
      <span className="text-muted-foreground">
        {facts.map(({ slug, text }, index) => (
          <Fragment key={slug}>
            {index === 0 ? "" : " · "}
            <LibraryHighlight
              className="inline-block"
              field={slug}
              matches={findMatches(slug, text, searches)}
              value={text}
            />
          </Fragment>
        ))}
      </span>
    );
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="library-page"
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
            noun={LIBRARY_NOUN}
            onChange={handleChange}
            onTotal={query.onTotal}
            readFacet={readFacet}
            readRows={readRows}
            renderCard={(text, columns) => (
              <LibraryTextEntry
                attributes={attributes}
                columns={columns}
                layout="list"
                text={text}
              />
            )}
            renderCells={(text, _isOpen, columns) => (
              <LibraryTextEntry
                attributes={attributes}
                columns={columns}
                layout="table"
                text={text}
              />
            )}
            renderName={renderName}
            renderProperties={renderProperties}
            results={query.results}
            rowKey={({ slug }) => slug}
            value={shown}
          />
        )}
      </QueryBar>
    </div>
  );
}
