import { STRIP_PLACEHOLDERS } from "../../../../query-bar.constants";
import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { AttributeResults } from "../../../attribute-menu/components/attribute-results/attribute-results";
import { AttributeState } from "../../../attribute-menu/components/attribute-state/attribute-state";
import { useMenuNavigation } from "../../../attribute-menu/hooks/use-menu-navigation/use-menu-navigation";

import { ScopeNotice } from "./components/scope-notice/scope-notice";
import { SheetLists } from "./components/sheet-lists/sheet-lists";
import { SheetSearch } from "./components/sheet-search/sheet-search";
import { useOpenAttributes } from "./hooks/use-open-attributes/use-open-attributes";

import type {
  AttributeRowActions,
  AttributeStrip,
} from "../../../attribute-menu/attribute-menu.types";
import type { QuerySheetBinding } from "../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** One tab's strip, the "or" edited, and what changes it. */
export interface SheetAttributesProperties extends QuerySheetBinding {
  className?: string | undefined;
  /** The filter edited; none edits those that must all match. */
  either?: string | undefined;
  onScope: (either?: string) => void;
  strip: AttributeStrip;
}

// 🧩 Component

/**
 * Renders a tab of the sheet: search, what is picked in order, then every attribute under its root's heading.
 */
export function SheetAttributes(
  properties: Readonly<SheetAttributesProperties>,
): ReactNode {
  const { attributes, className = "flex min-h-0 flex-1 flex-col" } = properties;
  const { either, limits, onChange, query, strip } = properties;
  // Select lists only values that are here already.
  const onOpen = strip === "filter" ? properties.onOpen : undefined;

  // 🪝 Hooks
  const { indexAttributes } = useAttributeIndex();
  // Indexed on each drawing: a memo's callback would pass the depth limit.
  const index = indexAttributes(attributes);
  const navigation = useMenuNavigation({
    index,
    onOpen,
    opensOn: undefined,
    strip,
  });
  const { goTo, opened, scroller, toggle } = useOpenAttributes(onOpen);

  // 🏗 Setup
  const { highlighted, idPrefix, search } = navigation;

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <AttributeState
      either={either}
      failedAttributes={properties.failedAttributes}
      idPrefix={idPrefix}
      index={index}
      isLoading={properties.isLoading}
      limits={limits}
      loadingAttributes={properties.loadingAttributes}
      onChange={onChange}
      query={query}
      search={search}
      strip={strip}
    >
      {({ found, ids, onTick, reason, view }) => {
        const actions: AttributeRowActions = {
          ...navigation.actions,
          // A search's match leaves the search for its place in the list.
          onOpen: (row) => {
            navigation.setSearch("");
            goTo(row.path);
          },
          onTick,
        };

        return (
          <div
            ref={navigation.rootReference}
            className={className}
            data-testid="sheet-attributes"
          >
            {either === undefined ? null : (
              <ScopeNotice
                either={either}
                index={index}
                onEnd={properties.onScope}
                query={query}
              />
            )}
            <SheetSearch
              activeId={ids[highlighted]}
              label="Search"
              listId={idPrefix}
              onChange={navigation.setSearch}
              onKeyDown={(event) => {
                navigation.searchKeys(event, ids);
              }}
              placeholder={STRIP_PLACEHOLDERS[strip]}
              query={search}
              reason={reason}
            />
            <div
              ref={scroller}
              className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pb-3"
              data-level="0"
              data-testid="sheet-scroller"
            >
              {search === "" ? (
                <SheetLists
                  actions={actions}
                  canCollapse={properties.canCollapse}
                  canExpand={properties.canExpand}
                  date={properties.date}
                  either={either}
                  hint={properties.hint}
                  index={index}
                  limits={limits}
                  locked={properties.locked}
                  onChange={onChange}
                  onCollapseAll={properties.onCollapseAll}
                  onExpandAll={properties.onExpandAll}
                  onGo={goTo}
                  onOpen={onOpen}
                  onScope={properties.onScope}
                  onToggle={toggle}
                  opened={opened}
                  query={query}
                  renderValuePanel={properties.renderValuePanel}
                  strip={strip}
                  toIcon={properties.toIcon}
                  view={view}
                />
              ) : (
                <AttributeResults
                  actions={actions}
                  className="relative min-w-0"
                  highlighted={highlighted}
                  id={idPrefix}
                  paths={found.paths}
                  toIcon={properties.toIcon}
                  view={view}
                />
              )}
            </div>
          </div>
        );
      }}
    </AttributeState>
  );
}
