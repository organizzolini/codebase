import { AttributeList } from "../attribute-list/attribute-list";
import { PickedList } from "../picked-list/picked-list";

import type {
  AttributeIndex,
  AttributeStrip,
} from "../../../../../attribute-menu/attribute-menu.types";
import type {
  QuerySheetBinding,
  SheetListing,
} from "../../../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's picks and attributes, and how to reach one. */
export interface SheetListsProperties
  extends
    Pick<QuerySheetBinding, "attributes" | "date" | "limits" | "query">,
    Pick<
      QuerySheetBinding,
      "onChange" | "onCollapseAll" | "onExpandAll" | "onOpen"
    >,
    Pick<
      SheetListing,
      "actions" | "onToggle" | "opened" | "timeZone" | "toIcon" | "view"
    > {
  className?: string | undefined;
  /** The "or" edited; none edits the filters that must all match. */
  either: string | undefined;
  index: AttributeIndex;
  onGo: (path: readonly string[]) => void;
  onScope: (either?: string) => void;
  strip: AttributeStrip;
}

// 🧩 Component

/**
 * Renders what is picked, then every attribute; a picked filter goes to its attribute below.
 */
export function SheetLists(
  properties: Readonly<SheetListsProperties>,
): ReactNode {
  const { actions, attributes, className, either, index } = properties;
  const { onChange, onGo, onScope, query, strip } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  // Goes to a filter's attribute, editing the "or" it is part of.
  const reveal = (field: string, next: string | undefined): void => {
    const parent = index.attributes.get(field)?.parents?.[0]?.slug;

    if (next !== either) onScope(next);

    onGo(parent === undefined ? [field] : [parent, field]);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="sheet-lists"
    >
      <PickedList
        attributes={attributes}
        date={properties.date}
        either={either}
        limits={properties.limits}
        onChange={onChange}
        onCollapseAll={properties.onCollapseAll}
        onExpandAll={properties.onExpandAll}
        onOr={(next, field) => {
          reveal(field, next);
        }}
        onValues={reveal}
        query={query}
        strip={strip}
      />
      <AttributeList
        actions={actions}
        onChange={onChange}
        onGo={onGo}
        onOpen={properties.onOpen}
        onToggle={properties.onToggle}
        opened={properties.opened}
        timeZone={properties.timeZone}
        toIcon={properties.toIcon}
        view={properties.view}
      />
    </div>
  );
}
