import { Tags } from "lucide-react";
import { Fragment, use } from "react";

import { usePickedGroupChips } from "../../../../../../../hooks/controls/use-picked-group-chips/use-picked-group-chips";
import { useGroupStrip } from "../../../../../../../hooks/group-strip/use-group-strip/use-group-strip";
import { TableGroupsContext } from "../../../../../../layouts/table/components/table-groups-provider/table-groups-provider.constants";
import { GROUP_PLACEHOLDER } from "../../../../../../querying/query-bar/components/group-strip/group-strip.constants";
import { StripChip } from "../../strip-chip";

import type { LayoutName } from "../../../../../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The layout whose groups the chips stand for.
 */
export interface PickedGroupChipsProperties {
  layout: LayoutName;
}

// 🧩 Component

/**
 * Renders a chip for each group opened by clicking it in a chart or list, in its color, whose Remove closes it again.
 */
export function PickedGroupChips(
  properties: Readonly<PickedGroupChipsProperties>,
): ReactNode {
  const { layout } = properties;

  // 🪝 Hooks
  const { listPickedGroups } = usePickedGroupChips();
  const { hasGroupRows } = useGroupStrip();
  const { dispatch, state } = use(TableGroupsContext);

  // 🏗 Setup
  const groups = hasGroupRows(layout) ? listPickedGroups(state) : [];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <Fragment>
      {groups.map(({ color, id, label }) => (
        <StripChip
          key={id}
          icon={
            color === undefined ? (
              <Tags aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full"
                data-testid="picked-group-swatch"
                style={{ background: color }}
              />
            )
          }
          label={label}
          onOnly={
            groups.length === 1
              ? undefined
              : () => {
                  for (const other of groups) {
                    if (other.id !== id) {
                      dispatch({ id: other.id, type: "toggle" });
                    }
                  }
                }
          }
          onRemove={() => {
            dispatch({ id, type: "toggle" });
          }}
          placeholder={GROUP_PLACEHOLDER}
        />
      ))}
    </Fragment>
  );
}
