import { useCallback, useMemo } from "react";

import { useLayoutGroupExpansion } from "../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion";
import { LayoutGroupsContext } from "../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.constants";

import type { LayoutGroupsAction } from "../../src/components/calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { ReactNode } from "react";

/**
 * Holds the open groups as a page does, reporting each action sent to them.
 */
export function LayoutGroupsSpy(
  properties: Readonly<{
    children?: ReactNode;
    onDispatch: (action: LayoutGroupsAction) => void;
  }>,
): ReactNode {
  const { children, onDispatch } = properties;
  const { groups } = useLayoutGroupExpansion();
  const { dispatch } = groups;
  // Stable, as the page's is, so what a layout writes on a change of it is not written again.
  const spied = useCallback(
    (action: LayoutGroupsAction): void => {
      onDispatch(action);
      dispatch(action);
    },
    [dispatch, onDispatch],
  );
  const value = useMemo(
    () => ({ ...groups, dispatch: spied }),
    [groups, spied],
  );

  return <LayoutGroupsContext value={value}>{children}</LayoutGroupsContext>;
}
