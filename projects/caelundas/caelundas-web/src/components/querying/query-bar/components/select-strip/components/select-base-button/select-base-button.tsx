import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import {
  isColumnChoice,
  toColumnIds,
} from "../../../../../../../hooks/use-query-params/hooks/use-select-strip/use-select-strip.utilities";
import { QueryCascader } from "../../../../../../controls/query-cascader/query-cascader";
import { ALL_TAGS_FIELD } from "../../../group-strip/components/event-group-model/event-group-fields.constants";
import { SelectIcon, TITLE } from "../../select-strip.constants";

import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The selected values, the choices, and the change handler.
 */
export interface SelectBaseButtonProperties {
  ids: readonly string[];
  items: CascaderNode[];
  onSelectChange: (values: readonly string[] | undefined) => void;
}

// 🧩 Component

/**
 * Renders the Select button and its searchable menu.
 */
export function SelectBaseButton(
  properties: Readonly<SelectBaseButtonProperties>,
): ReactNode {
  const { ids, items, onSelectChange } = properties;

  // 🪝 Hooks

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
            variant="outline"
          >
            <SelectIcon aria-hidden="true" />
            {TITLE}
          </Button>
        }
      />
      <PopoverContent
        align="start"
        aria-label="Select"
        className="w-80 max-w-[90vw] p-0"
      >
        <QueryCascader
          cascade={false}
          defaultExpanded={[ALL_TAGS_FIELD]}
          items={items}
          mode="tree"
          onValueChange={(next) => {
            onSelectChange(toColumnIds(next, ids));
          }}
          placeholder="Select..."
          selectable={isColumnChoice}
          value={[...ids]}
          verb="Select"
          branchBoxes
          branchTags
          multiple
          parentBoxes
        />
      </PopoverContent>
    </Popover>
  );
}
