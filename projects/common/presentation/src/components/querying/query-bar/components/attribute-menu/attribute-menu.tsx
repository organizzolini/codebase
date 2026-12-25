import { useEffect } from "react";

import { QueryMenuReason } from "../../../query-menu-tree/components/query-menu-reason/query-menu-reason";
import { QuerySearch } from "../../../query-menu-tree/components/query-search/query-search";
import { QUERY_MENU_CUT_REASON } from "../../../query-menu-tree/query-menu-tree.constants";

import {
  pickedSlugs,
  toggleFilter,
  toggleLevel,
  toPlaces,
} from "./attribute-menu.utilities";
import { AttributeColumns } from "./components/attribute-columns/attribute-columns";
import { indexAttributes } from "./components/attribute-index/attribute-index.utilities";
import { AttributeResults } from "./components/attribute-results/attribute-results";
import { listMatches } from "./components/attribute-results/attribute-results.utilities";
import { toRows } from "./components/attribute-row/attribute-row.utilities";
import { useMenuNavigation } from "./hooks/use-menu-navigation/use-menu-navigation";
import { focusColumn } from "./hooks/use-menu-navigation/use-menu-navigation.utilities";

import type { QueryCatalogLimits, QueryState } from "../../query-bar.types";
import type {
  Attribute,
  AttributeRowActions,
  AttributeStrip,
  AttributeView,
} from "./attribute-menu.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const PLACEHOLDERS: Readonly<Record<AttributeStrip, string>> = {
  filter: "Filter by…",
  group: "Group by…",
  sort: "Sort by…",
};

// 🔖 Type

/** The attributes, the query, its changes and the strip. */
export interface AttributeMenuProperties {
  attributes: readonly Attribute[];
  className?: string | undefined;
  /** The filter edited; none edits those that must all match. */
  either?: string | undefined;
  /** The attributes whose values could not be read; a press asks again. */
  failedAttributes?: readonly string[] | undefined;
  limits?: QueryCatalogLimits | undefined;
  /** The attributes whose values are on their way. */
  loadingAttributes?: readonly string[] | undefined;
  onChange: (query: QueryState) => void;
  onClose?: (() => void) | undefined;
  /** Told of an attribute opened in Filter, to read its values. */
  onOpen?: ((slug: string) => void) | undefined;
  /** The attribute, or root, open at first. */
  opensOn?: string | undefined;
  /** With its view's own filters filled in. */
  query: QueryState;
  /** Draws what ends a row, such as `RowActions`, given the row's tab stop. */
  renderRowEnd?:
    | ((attribute: Attribute, tabIndex: number) => ReactNode)
    | undefined;
  strip: AttributeStrip;
  /** What days are picked in; the reader's own without it. */
  timeZone?: string | undefined;
  /** The icon an attribute's slug stands for. */
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
}

// 🧩 Component

/**
 * Renders attributes in columns, searched and ticked by pointer or keyboard: roots, their attributes and, in Filter, values or inputs.
 */
export function AttributeMenu(
  properties: Readonly<AttributeMenuProperties>,
): ReactNode {
  const {
    attributes,
    className = "flex w-fit max-w-full min-w-0 flex-col",
    either,
    failedAttributes,
    limits,
    loadingAttributes,
    onChange,
    onOpen,
    query,
    renderRowEnd,
    strip,
    toIcon,
  } = properties;

  // 🪝 Hooks
  // Indexed on each drawing: a memo's callback would pass the depth limit.
  const index = indexAttributes(attributes);
  const navigation = useMenuNavigation({
    index,
    onClose: properties.onClose,
    onOpen,
    opensOn: properties.opensOn,
    strip,
  });

  // 🏗 Setup
  const { highlighted, idPrefix, open, search } = navigation;
  const view: AttributeView = {
    either,
    failed: new Set(failedAttributes),
    index,
    limits,
    loading: new Set(loadingAttributes),
    picked: pickedSlugs(index, query, { either, strip }),
    places: toPlaces(index, query, strip),
    query,
    strip,
  };
  const found = listMatches(view, search);
  const matches = toRows(view, found.paths, []);
  const ids: string[] = [];

  for (const { path } of found.paths) {
    ids.push(`${idPrefix}-${path.join("-")}`);
  }

  // 💪 Handlers
  const actions: AttributeRowActions = {
    ...navigation.actions,
    onOpen: navigation.show,
    onTick: ({ path }) => {
      const next =
        strip === "filter"
          ? toggleFilter(index, query, { either, path })
          : toggleLevel(index, query, { path, strip });

      if (next !== query) onChange(next);
    },
  };

  // ♻️ Lifecycle
  // Here rather than in the hook, which would pass the depth limit.
  useEffect(() => {
    const { pending, rootReference } = navigation;

    if (pending.current !== null) {
      focusColumn(rootReference.current, pending.current);
      pending.current = null;
    }
  });

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={navigation.rootReference}
      className={className}
      data-testid="attribute-menu"
    >
      <QuerySearch
        activeId={ids[highlighted]}
        label="Search"
        listId={idPrefix}
        onChange={navigation.setSearch}
        onKeyDown={(event) => {
          navigation.searchKeys(event, ids);
        }}
        placeholder={PLACEHOLDERS[strip]}
        query={search}
      />
      <QueryMenuReason reason={found.isCut ? QUERY_MENU_CUT_REASON : ""} />
      {search === "" ? (
        <AttributeColumns
          actions={actions}
          id={idPrefix}
          label={PLACEHOLDERS[strip].slice(0, -1)}
          onChange={(next) => {
            // Applying redraws the inputs, dropping the focus.
            navigation.focus({ ifLost: true, level: 2 });
            onChange(next);
          }}
          onOpen={onOpen}
          open={open}
          renderRowEnd={renderRowEnd}
          timeZone={properties.timeZone}
          toIcon={toIcon}
          view={view}
        />
      ) : (
        <AttributeResults
          actions={actions}
          highlighted={highlighted}
          id={idPrefix}
          renderRowEnd={renderRowEnd}
          rows={matches}
          toIcon={toIcon}
          view={view}
        />
      )}
    </div>
  );
}
