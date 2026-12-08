import { DropdownMenuItem } from "@codebase/presentation";

import { useNodeMenu } from "../../../../../../../../../../../../../../../hooks/controls/use-node-menu/use-node-menu";
import { NODE_RELATIONS } from "../../../../../../../../../../../../../../controls/node-menu/node-menu.constants";
import { StateBox } from "../../../../../../../../../../../../../../controls/state-box/state-box";

import type {
  NodeRelation,
  NodeState,
} from "../../../../../../../../../../../../../../controls/node-menu/node-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Which tags the item takes, how many are picked, and what pressing it does. */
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
  const { className, onSelect, relation, state, verb } = properties;

  // 🪝 Hooks
  const { toAriaChecked, toNodeMenuLabel } = useNodeMenu();

  // 🏗 Setup
  const { Icon, indented } = NODE_RELATIONS.find(
    (entry) => entry.relation === relation,
  ) ?? { Icon: undefined, indented: false };

  // 💪 Handlers
  const handleClick = (): void => {
    onSelect(relation);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <DropdownMenuItem
      aria-checked={toAriaChecked(state)}
      className={className ?? (indented ? "ms-6" : "")}
      data-testid="query-option-ellipsis-option"
      onClick={handleClick}
      role="menuitemcheckbox"
    >
      <StateBox state={state} />
      {Icon === undefined ? null : <Icon aria-hidden="true" />}
      {toNodeMenuLabel(verb, relation)}
    </DropdownMenuItem>
  );
}
