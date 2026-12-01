import { Fragment } from "react";

import {
  ContextMenuCheckboxItem,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from "@codebase/presentation";

import { SUBMENU_CLASS_NAME } from "../../event-query-menu.constants";

import {
  DIRECTION_MARKS,
  SECTION_LABELS,
} from "./event-query-submenu.constants";
import { isRootHeading, stopMenuClick } from "./event-query-submenu.utilities";

import type {
  EventQueryItem,
  EventQuerySections,
} from "../../event-query-menu.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/**
 * A submenu's name and icon, and the choices to list under Tags and Timings.
 */
export interface EventQuerySubmenuProperties {
  className?: string;
  icon: ReactNode;
  items: EventQuerySections;
  label: string;
}

// 🧩 Component

/**
 * Renders one submenu of the event menu, its tags then its timings; with nothing to offer it renders nothing.
 */
export function EventQuerySubmenu(
  properties: Readonly<EventQuerySubmenuProperties>,
): ReactNode {
  const { className, icon, items, label } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const sections = [
    { items: items.tags, label: SECTION_LABELS.tags },
    { items: items.timings, label: SECTION_LABELS.timings },
  ].filter((section) => section.items.length > 0);

  // 💪 Handlers
  const renderItem = (item: EventQueryItem): ReactElement => (
    <ContextMenuCheckboxItem
      key={item.id}
      checked={item.checked}
      onCheckedChange={() => {
        item.onSelect();
      }}
      style={
        item.depth === undefined || item.depth === 0
          ? undefined
          : { paddingInlineStart: `${String(0.5 + item.depth * 0.75)}rem` }
      }
      closeOnClick
    >
      {item.icon}
      <span className="truncate">{item.label}</span>
      {item.detail === undefined ? null : (
        <span className="text-muted-foreground ml-auto truncate pl-3 text-xs">
          {item.detail}
          {item.direction === undefined ? "" : DIRECTION_MARKS[item.direction]}
        </span>
      )}
    </ContextMenuCheckboxItem>
  );

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (sections.length === 0) {
    return null;
  }

  // 🎨 Markup
  return (
    <ContextMenuSub>
      <ContextMenuSubTrigger
        className={className}
        data-testid="event-query-submenu"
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
            {section.items.map((item, at) => (
              <Fragment key={item.id}>
                {isRootHeading(item, section.items[at - 1]) ? (
                  <ContextMenuLabel className="pt-1">
                    {item.root}
                  </ContextMenuLabel>
                ) : null}
                {renderItem(item)}
              </Fragment>
            ))}
          </ContextMenuGroup>
        ))}
      </ContextMenuSubContent>
    </ContextMenuSub>
  );
}
