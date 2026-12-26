import { useState } from "react";

import {
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  QueryMenuTree,
} from "@codebase/presentation";

import { SUBMENU_CLASS_NAME } from "../../event-menu.constants";
import { useMenuClick } from "../../hooks/use-menu-click/use-menu-click";

import { SECTION_LABELS } from "./event-menu-submenu.constants";
import { useEventMenuSubmenu } from "./hooks/use-event-menu-submenu/use-event-menu-submenu";

import type { EventQuerySections } from "../../event-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A submenu's name, icon, and the Attributes and Timings choices. */
export interface EventMenuSubmenuProperties {
  className?: string;
  icon: ReactNode;
  items: EventQuerySections;
  label: string;
}

// 🧩 Component

/**
 * Renders one submenu of the event menu, its attributes then its timings; with nothing to offer it renders nothing.
 */
export function EventMenuSubmenu(
  properties: Readonly<EventMenuSubmenuProperties>,
): ReactNode {
  const { className = "contents", icon, items, label } = properties;

  // 🪝 Hooks
  const [isOpened, setIsOpened] = useState(false);
  const { keepMenuKeys, stopMenuClick } = useMenuClick();
  const { renderTimingItem, toEventAttributeChanges, toEventAttributeTree } =
    useEventMenuSubmenu();

  // 🏗 Setup
  const sections = [
    { items: items.attributes, label: SECTION_LABELS.attributes },
    { items: items.timings, label: SECTION_LABELS.timings },
  ].filter((section) => section.items.length > 0);
  const selected = items.attributes.flatMap((item) =>
    item.checked ? [item.id] : [],
  );

  // 💪 Handlers
  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (sections.length === 0) {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-menu-submenu"
    >
      <ContextMenuSub onOpenChangeComplete={setIsOpened}>
        <ContextMenuSubTrigger>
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
              {section.label === SECTION_LABELS.attributes ? (
                <div
                  onKeyDown={keepMenuKeys}
                  role="presentation"
                >
                  <QueryMenuTree
                    // An opening menu focuses its own items, so the search waits for it to finish.
                    focusSearch={isOpened}
                    items={toEventAttributeTree(items.attributes)}
                    onValueChange={(next) => {
                      const change = toEventAttributeChanges(
                        items.attributes,
                        next,
                      )[0];
                      items.attributes
                        .find((item) => item.id === change?.id)
                        ?.onSelect();
                    }}
                    placeholder="Search attributes..."
                    value={selected}
                    multiple
                    pickOnEnter
                  />
                </div>
              ) : (
                section.items.map((item) => renderTimingItem(item))
              )}
            </ContextMenuGroup>
          ))}
        </ContextMenuSubContent>
      </ContextMenuSub>
    </div>
  );
}
