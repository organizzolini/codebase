import { DropdownMenuItem } from "@codebase/presentation";

import { useNodeMenu } from "../../../../../../../../hooks/use-node-menu/use-node-menu";
import { NODE_RELATIONS } from "../../../../../../../../hooks/use-node-menu/use-node-menu.constants";
import { StateBox } from "../../../state-box/state-box";

import type {
  NodeRelation,
  NodeState,
} from "../../../../../../../../hooks/use-node-menu/use-node-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The tags the item takes, their state, and what pressing does. */
export interface QueryOptionEllipsisOptionProperties {
  className?: string;
  onSelect: (relation: NodeRelation) => void;
  relation: NodeRelation;
  /**
   * Checked when all of its tags are picked, dashed when some are, empty when none.
   */
  state: NodeState;
  /**
   * What the item does with the tags, such as Group.
   */
  verb: string;
}

// 🧩 Component

/**
 * Renders one item of a row's menu: its icon, its box and what it does with the tags beneath.
 */
export function QueryOptionEllipsisOption(
  properties: Readonly<QueryOptionEllipsisOptionProperties>,
): ReactNode {
  const {
    className = "contents",
    onSelect,
    relation,
    state,
    verb,
  } = properties;

  // 🪝 Hooks
  const { toAriaChecked, toNodeMenuLabel } = useNodeMenu();

  // 🏗 Setup
  const { icon, indented } = NODE_RELATIONS.find(
    (entry) => entry.relation === relation,
  ) ?? { icon: undefined, indented: false };

  // 💪 Handlers
  const handleClick = (): void => {
    onSelect(relation);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-option-ellipsis-option"
    >
      <DropdownMenuItem
        aria-checked={toAriaChecked(state)}
        className={indented ? "ms-6" : ""}
        onClick={handleClick}
        role="menuitemcheckbox"
      >
        <StateBox state={state} />
        {icon}
        {toNodeMenuLabel(verb, relation)}
      </DropdownMenuItem>
    </div>
  );
}
