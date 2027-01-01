import {
  OpenNoticeRegion,
  QueryFailure,
  QueryResults,
} from "@codebase/presentation";

import { useMeandersFailure } from "../../hooks/use-meanders-failure/use-meanders-failure";
import { useMeandersReads } from "../../hooks/use-meanders-reads/use-meanders-reads";
import { MeanderEntry } from "../meander-entry/meander-entry";

import { MeanderSample } from "./components/meander-sample/meander-sample";
import { PatternEquation } from "./components/pattern-equation/pattern-equation";

import type { UseMeandersQueryResult } from "../../hooks/use-meanders-query/use-meanders-query.types";
import type { QueryHeading } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the MeanderResults component.
 */
export interface MeanderResultsProperties {
  className?: string;
  query: UseMeandersQueryResult;
}

// 🧩 Component

/**
 * Renders what a query finds, under its headings, or why its link cannot be read.
 */
export function MeanderResults(
  properties: Readonly<MeanderResultsProperties>,
): ReactNode {
  const { className, query } = properties;

  // 🪝 Hooks
  const { describeFailure } = useMeandersFailure();
  const { readFacet, readRows } = useMeandersReads();

  // 🏗 Setup
  const { unknownError } = query;

  // 💪 Handlers
  // Only a value with a note is a shape to picture and define: a number says itself.
  const renderIcon = (
    { note }: QueryHeading,
    path: readonly string[],
  ): ReactNode =>
    note ? (
      <MeanderSample
        path={path}
        query={query.shown}
      />
    ) : null;
  const renderLead = ({ filter, note }: QueryHeading): ReactNode =>
    note ? (
      <PatternEquation
        attribute={filter.slice(filter.indexOf("/") + 1)}
        attributes={query.catalog.attributes}
      />
    ) : null;
  // Unlabelled, as a pattern's note says what its name does not.
  const renderProperties = ({ note }: QueryHeading): ReactNode =>
    note ? <span className="text-muted-foreground">{note}</span> : null;

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="meander-results"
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
          cardMinimumWidth="24rem"
          catalog={query.catalog}
          className="mt-4"
          columns={query.headers}
          depth={query.depth}
          describeFailure={describeFailure}
          noun="meanders"
          onChange={query.handleChange}
          onTotal={query.onTotal}
          readFacet={readFacet}
          readRows={readRows}
          renderCard={(meander) => (
            <MeanderEntry
              attributes={query.catalog.attributes}
              layout="list"
              meander={meander}
              repeats={query.repeats}
              selected={query.selected}
            />
          )}
          renderCells={(meander) => (
            <MeanderEntry
              attributes={query.catalog.attributes}
              layout="table"
              meander={meander}
              repeats={query.repeats}
              selected={query.selected}
            />
          )}
          renderIcon={renderIcon}
          renderLead={renderLead}
          renderProperties={renderProperties}
          results={query.results}
          rowKey={(meander) => meander.id}
          value={query.shown}
        />
      )}
    </div>
  );
}
