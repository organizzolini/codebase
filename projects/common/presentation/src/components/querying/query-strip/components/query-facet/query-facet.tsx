import { cn } from "cn";
import { ArrowDown, ArrowUp } from "lucide-react";

import { ButtonGroup } from "../../../../ui/button-group";
import { FacetOperator } from "../../../query-bar/components/facet-actions/components/facet-operator/facet-operator";
import { FacetActions } from "../../../query-bar/components/facet-actions/facet-actions";
import { QUERY_FACET_PARTS_CLASS_NAME } from "../../query-strip.constants";
import { QueryMenuPopover } from "../query-menu-popover/query-menu-popover";

import { QueryFacetButton } from "./components/query-facet-button/query-facet-button";
import { QueryFacetLocked } from "./components/query-facet-locked/query-facet-locked";

import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
  QueryMenuOptions,
} from "../../query-strip.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The facet to draw. */
export interface QueryFacetProperties {
  className?: string | undefined;
  facet: QueryFacetModel;
  /** How the facet's menus search and open. */
  menus?: QueryMenuOptions | undefined;
}

// 🧩 Component

/**
 * Renders one facet as joined buttons, each opening a menu; one with actions opens them from its name.
 */
export function QueryFacet(
  properties: Readonly<QueryFacetProperties>,
): ReactNode {
  const { className, facet, menus } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const Arrow = facet.order === "ASCENDING" ? ArrowUp : ArrowDown;
  const name = facet.order === "ASCENDING" ? "ascending" : "descending";
  // A sort is named by its order, which its tooltip says unless titled.
  const sorted =
    facet.order === undefined ? undefined : `Sorted by ${facet.label}, ${name}`;
  const first = { ...facet, title: facet.title ?? sorted };
  const { actions } = facet;

  // 💪 Handlers
  const toButton = (
    segment: QueryFacetSegmentModel,
    arrow?: ReactNode,
  ): ReactElement => {
    const { menu, onPress, operator, panel } = segment;
    const opens = menu !== undefined || panel !== undefined;
    const isIdle =
      segment.disabled === true ||
      (segment.iconOnly === true && !opens && onPress === undefined);
    const trigger = (
      <QueryFacetButton
        aria-disabled={isIdle || undefined}
        arrow={arrow}
        {...(segment === first && sorted !== undefined
          ? { "aria-label": sorted }
          : {})}
        icon={segment.icon}
        iconOnly={segment.iconOnly}
        label={segment.label}
        onClick={onPress}
        title={segment.title}
      />
    );

    return (
      <div
        key={segment === first ? "label" : segment.key}
        ref={keepFocusInFacet}
        className="contents"
        data-facet-part=""
        data-slot="query-facet-part"
      >
        {segment === first && actions !== undefined ? (
          <FacetActions
            {...(actions.strip === "select"
              ? {
                  label: facet.label,
                  options: facet.options ?? {},
                  replace: menu && { ...menus, ...menu },
                  strip: actions.strip,
                }
              : actions)}
            trigger={trigger}
          />
        ) : operator ? (
          <FacetOperator
            {...operator}
            trigger={trigger}
          />
        ) : opens ? (
          <QueryMenuPopover
            closeOnPick={segment.closeOnPick ?? menu?.multiple !== true}
            isOpen={segment.isOpen}
            menu={menu && { ...menus, ...menu }}
            onClose={segment.onClose}
            onOpen={segment.onOpen}
            onOpenChange={segment.onOpenChange}
            panel={panel}
            title={segment.title ?? segment.label}
            trigger={trigger}
          />
        ) : (
          trigger
        )}
      </div>
    );
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (facet.lockedReason !== undefined) {
    return (
      <QueryFacetLocked
        className={className}
        icon={facet.icon}
        iconOnly={facet.iconOnly}
        label={facet.label}
        reason={facet.lockedReason}
      />
    );
  }

  // 🎨 Markup
  return (
    <ButtonGroup
      className={cn(QUERY_FACET_PARTS_CLASS_NAME, "max-w-full", className)}
      data-join={facet.join}
      data-slot="query-facet"
      data-strip-item=""
      data-testid="query-facet"
    >
      {facet.join === undefined ? null : (
        <span
          className={cn(
            "text-muted-foreground bg-muted flex h-7 shrink-0 cursor-default items-center border px-2 text-xs font-semibold uppercase select-none",
            facet.join === "and"
              ? "me-2 rounded-lg"
              : "in-data-line-start:rounded-l-lg border-l-0 in-data-line-start:border-l",
          )}
        >
          {facet.join}
        </span>
      )}
      {toButton(
        first,
        facet.order === undefined ? null : <Arrow aria-hidden="true" />,
      )}
      {facet.segments?.map((segment) => toButton(segment))}
    </ButtonGroup>
  );
}

// 🔏 Private Functions

/** Hands a removed button's focus to the facet's first, not the page. */
function keepFocusInFacet(part: HTMLDivElement): () => void {
  const facet = part.parentElement;

  return () => {
    if (part.contains(document.activeElement)) {
      facet?.querySelector("button")?.focus();
    }
  };
}
