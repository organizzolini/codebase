import { useRef as useReference } from "react";

import {
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from "@codebase/presentation";

import { QueryMenuTree } from "../../../../../../../../../query-bar/components/page-strip/components/query-menu-tree/query-menu-tree";
import { SUBMENU_CLASS_NAME } from "../../../../../../../event-menu/event-menu.constants";
import { useMenuClick } from "../../hooks/use-menu-click/use-menu-click";
import { useQueryMenuOptionSubmenu } from "../../hooks/use-query-menu-option-submenu/use-query-menu-option-submenu";

import { SECTION_LABELS } from "./query-menu-option-submenu.constants";

import type { EventQuerySections } from "../../../../../../../event-menu/event-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A submenu's name, icon, and the Tags and Timings choices. */
export interface QueryMenuOptionSubmenuProperties {
  className?: string;
  icon: ReactNode;
  items: EventQuerySections;
  label: string;
}

// 🧩 Component

/**
 * Renders one submenu of the event menu, its tags then its timings; with nothing to offer it renders nothing.
 */
export function QueryMenuOptionSubmenu(
  properties: Readonly<QueryMenuOptionSubmenuProperties>,
): ReactNode {
  const { className, icon, items, label } = properties;

  // 🪝 Hooks
  const searchReference = useReference<HTMLInputElement>(null);
  const openedByKeyboard = useReference(false);
  const { stopMenuClick } = useMenuClick();
  const { renderTimingItem, toEventTagChanges, toEventTagTree } =
    useQueryMenuOptionSubmenu();

  // 🏗 Setup
  const sections = [
    { items: items.tags, label: SECTION_LABELS.tags },
    { items: items.timings, label: SECTION_LABELS.timings },
  ].filter((section) => section.items.length > 0);
  const tagTree = toEventTagTree(items.tags);
  const selected = items.tags.flatMap((item, index) =>
    item.checked ? [String(index)] : [],
  );
  const selectable = new Set(
    items.tags.flatMap((item, index) =>
      item.disabled === true ? [] : [String(index)],
    ),
  );

  // 💪 Handlers
  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (sections.length === 0) {
    return null;
  }

  // 🎨 Markup
  return (
    <ContextMenuSub
      onOpenChange={(open, details) => {
        openedByKeyboard.current = open && details.event.type === "keydown";
      }}
      onOpenChangeComplete={(open) => {
        if (open && openedByKeyboard.current) {
          searchReference.current?.focus();
        }
      }}
    >
      <ContextMenuSubTrigger
        className={className}
        data-testid="query-menu-option-submenu"
      >
        {icon}
        {label}
      </ContextMenuSubTrigger>
      <ContextMenuSubContent
        className={SUBMENU_CLASS_NAME}
        onClick={stopMenuClick}
      >
        {sections.map((section, index) => (
          <ContextMenuGroup key={section.label}>
            {index === 0 ? null : <ContextMenuSeparator />}
            <ContextMenuLabel>{section.label}</ContextMenuLabel>
            {section.label === SECTION_LABELS.tags ? (
              <QueryMenuTree
                defaultExpanded={items.tags.map((_, row) => String(row))}
                inputRef={searchReference}
                items={tagTree}
                onValueChange={(next) => {
                  const change = toEventTagChanges(items.tags, next)[0];
                  items.tags.find((item) => item.id === change?.id)?.onSelect();
                }}
                placeholder="Search tags..."
                relationSelection={
                  items.onTagsChange === undefined
                    ? undefined
                    : {
                        onValueChange: (next) => {
                          const changes = toEventTagChanges(items.tags, next);

                          if (changes.length > 0) {
                            items.onTagsChange?.(changes);
                          }
                        },
                        value: selected,
                      }
                }
                selectable={(node) => selectable.has(node.value)}
                value={selected}
                verb={
                  items.onTagsChange === undefined
                    ? undefined
                    : label.split(" ")[0]
                }
                branchTags
                multiple
                parentBoxes
              />
            ) : (
              section.items.map((item) => renderTimingItem(item))
            )}
          </ContextMenuGroup>
        ))}
      </ContextMenuSubContent>
    </ContextMenuSub>
  );
}
