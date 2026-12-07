import { ListTree } from "lucide-react";

import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useGroupStripItems } from "../../../../../../../hooks/group-strip/use-group-strip-items/use-group-strip-items";
import { QueryCascader } from "../../../../../../controls/query-cascader/query-cascader";
import { FACET_POPOVER_CLASS_NAME } from "../../../../../../controls/query-cascader/query-cascader.constants";
import { TITLE } from "../../group-strip.constants";
import { ALL_TAGS_FIELD } from "../event-group-model/event-group-fields.constants";

import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The grouping choices, selected rows, and change handler. */
export interface GroupBaseButtonProperties {
  hint: string | undefined;
  items: CascaderNode[];
  onValueChange: (value: string[]) => void;
  value: string[];
}

// 🧩 Component

/** Opens the grouping tree. */
export function GroupBaseButton(
  properties: Readonly<GroupBaseButtonProperties>,
): ReactNode {
  const { hint, items, onValueChange, value } = properties;

  // 🪝 Hooks
  const { isPickedRow } = useGroupStripItems();
  // 🏗 Setup
  // 💪 Handlers
  // ♻️ Lifecycle
  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            size="sm"
            title={hint}
            variant="outline"
          >
            <ListTree aria-hidden="true" />
            {TITLE}
          </Button>
        }
      />
      <PopoverContent
        align="start"
        aria-label="Group by"
        className={FACET_POPOVER_CLASS_NAME}
      >
        <QueryCascader
          cascade={false}
          defaultExpanded={[ALL_TAGS_FIELD]}
          items={items}
          mode="tree"
          onValueChange={onValueChange}
          placeholder="Group by..."
          selectable={isPickedRow}
          value={value}
          verb="Group"
          branchBoxes
          branchTags
          multiple
          parentBoxes
        />
      </PopoverContent>
    </Popover>
  );
}
