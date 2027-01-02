import { useEffect } from "react";

import { QueryMenuReason } from "../../../query-menu-tree/components/query-menu-reason/query-menu-reason";
import { QuerySearch } from "../../../query-menu-tree/components/query-search/query-search";
import { STRIP_PLACEHOLDERS } from "../../query-bar.constants";

import { AttributeColumns } from "./components/attribute-columns/attribute-columns";
import { useAttributeIndex } from "./components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { AttributeResults } from "./components/attribute-results/attribute-results";
import { AttributeState } from "./components/attribute-state/attribute-state";
import { useColumnFocus } from "./hooks/use-menu-navigation/hooks/use-column-focus/use-column-focus";
import { useMenuNavigation } from "./hooks/use-menu-navigation/use-menu-navigation";

import type { QueryState } from "../../../query-link/components/query-language/query-language.types";
import type { QueryCatalogLimits } from "../../query-bar.types";
import type {
  Attribute,
  AttributeIndex,
  AttributeRowActions,
  AttributeStrip,
  RenderValuePanel,
} from "./attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The attributes, the query, its changes and the strip. */
export interface AttributeMenuProperties {
  attributes: readonly Attribute[];
  className?: string | undefined;
  /** The filter edited; none edits those that must all match. */
  either?: string | undefined;
  /** The attributes whose values could not be read; a press asks again. */
  failedAttributes?: readonly string[] | undefined;
  /** Whether the rest of the attributes are on their way. */
  isLoading?: boolean | undefined;
  limits?: QueryCatalogLimits | undefined;
  /** The attributes whose values are on their way. */
  loadingAttributes?: readonly string[] | undefined;
  onChange: (query: QueryState) => void;
  onClose?: (() => void) | undefined;
  /** Told of an attribute opened in Filter, to read its values. */
  onOpen?: ((slug: string) => void) | undefined;
  /** The attribute, or root, open at first; else the first picked or offered. */
  opensOn?: string | undefined;
  /** With its view's own filters filled in. */
  query: QueryState;
  /** Draws what ends a row, such as `RowActions`, given the row's tab stop. */
  renderRowEnd?:
    | ((attribute: Attribute, tabIndex: number) => ReactNode)
    | undefined;
  /** Draws a typed attribute's inputs in Filter. */
  renderValuePanel: RenderValuePanel;
  strip: AttributeStrip;
  /** The icon an attribute's slug stands for. */
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
}

// 🧩 Component

/**
 * Renders attributes in columns, searched and ticked by pointer or keyboard: roots, their attributes and, in Filter and Select, values or inputs.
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
    query,
    renderRowEnd,
    strip,
    toIcon,
  } = properties;
  // Select lists only values that are here already.
  const onOpen = strip === "filter" ? properties.onOpen : undefined;

  // 🪝 Hooks
  const { focusColumn } = useColumnFocus();
  const { indexAttributes } = useAttributeIndex();
  // Indexed on each drawing: a memo's callback would pass the depth limit.
  const index = indexAttributes(attributes);
  const navigation = useMenuNavigation({
    index,
    onClose: properties.onClose,
    onOpen,
    opensOn:
      properties.opensOn ?? toOpeningAttribute(index, { either, query, strip }),
    strip,
  });

  // 🏗 Setup
  const { highlighted, idPrefix, open, search } = navigation;

  // 💪 Handlers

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
    <AttributeState
      either={either}
      failedAttributes={failedAttributes}
      idPrefix={idPrefix}
      index={index}
      isLoading={properties.isLoading}
      limits={limits}
      loadingAttributes={loadingAttributes}
      onChange={onChange}
      query={query}
      search={search}
      strip={strip}
    >
      {({ found, ids, onTick, reason, view }) => {
        const actions: AttributeRowActions = {
          ...navigation.actions,
          onOpen: navigation.show,
          onTick,
        };

        return (
          <div
            ref={navigation.rootReference}
            className={className}
            data-slot="attribute-menu"
            data-testid="attribute-menu"
          >
            <QuerySearch
              activeId={ids[highlighted]}
              // The box fills the menu, and never widens it past the columns.
              className="p-1 [&_input]:w-0"
              label="Search"
              listId={idPrefix}
              onChange={navigation.setSearch}
              onKeyDown={(event) => {
                navigation.searchKeys(event, ids);
              }}
              placeholder={STRIP_PLACEHOLDERS[strip]}
              query={search}
            />
            <QueryMenuReason reason={reason} />
            {search === "" ? (
              <AttributeColumns
                actions={actions}
                id={idPrefix}
                label={STRIP_PLACEHOLDERS[strip].slice(0, -1)}
                onChange={(next) => {
                  // Applying redraws the inputs, dropping the focus.
                  navigation.focus({ ifLost: true, level: 2 });
                  onChange(next);
                }}
                onOpen={onOpen}
                open={open}
                renderRowEnd={renderRowEnd}
                renderValuePanel={properties.renderValuePanel}
                toIcon={toIcon}
                view={view}
              />
            ) : (
              <AttributeResults
                actions={actions}
                highlighted={highlighted}
                id={idPrefix}
                paths={found.paths}
                renderRowEnd={renderRowEnd}
                toIcon={toIcon}
                view={view}
              />
            )}
          </div>
        );
      }}
    </AttributeState>
  );
}

// 🔏 Private Functions

/** What shows every column: the first pick's, else the first root's. */
function toOpeningAttribute(
  index: AttributeIndex,
  opened: Readonly<Pick<AttributeMenuProperties, "either" | "query" | "strip">>,
): string | undefined {
  const { either, query, strip } = opened;
  const { filtering, grouping, selecting, sorting } = query;
  const picked = {
    filter: filtering?.rules.find((rule) => rule.either === either)?.field,
    group: grouping?.facets[0],
    select: selecting?.attributes[0],
    sort: sorting?.facets[0]?.field,
  }[strip];
  // A step's filter is picked on its attribute.
  const own = index.ranged.get(picked ?? "") ?? picked ?? "";

  const offered = index.offered[strip];
  // A link may hold a pick its strip offers no more, which has no row here.
  const isOffered = offered.has(own) || offered.has(index.steps.get(own) ?? "");
  const roots = index.roots.map(({ slug }) => slug);
  const isRoot = roots.includes(own);

  if (isOffered && !isRoot) return own;

  // A root may be offered itself and hold nothing that is, so its child tells.
  for (const root of isRoot ? [own, ...roots] : roots) {
    const child = index.children
      .get(root)
      ?.find(({ slug }) => offered.has(slug));

    if (child !== undefined) return strip === "filter" ? child.slug : root;
  }

  return undefined;
}
