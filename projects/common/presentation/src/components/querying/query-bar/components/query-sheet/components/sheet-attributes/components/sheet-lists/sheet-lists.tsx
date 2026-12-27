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
    Pick<QuerySheetBinding, "date" | "limits" | "query">,
    Pick<
      QuerySheetBinding,
      "onChange" | "onCollapseAll" | "onExpandAll" | "onOpen"
    >,
    Pick<
      SheetListing,
      "actions" | "onToggle" | "opened" | "renderValuePanel" | "toIcon" | "view"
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
  const { actions, className, either, index } = properties;
  const { onChange, onGo, onScope, query, strip } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  // Goes to a filter's attribute, editing the "or" it is part of.
  const reveal = (next: string | undefined, field: string): void => {
    // A step's filter is picked on its attribute.
    const slug = index.ranged.get(field) ?? field;
    const parent = index.attributes.get(slug)?.parents?.[0]?.slug;

    if (next !== either) onScope(next);

    onGo(parent === undefined ? [slug] : [parent, slug]);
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
        date={properties.date}
        either={either}
        index={index}
        limits={properties.limits}
        onChange={onChange}
        onCollapseAll={properties.onCollapseAll}
        onExpandAll={properties.onExpandAll}
        onOr={reveal}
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
        renderValuePanel={properties.renderValuePanel}
        toIcon={properties.toIcon}
        view={properties.view}
      />
    </div>
  );
}
