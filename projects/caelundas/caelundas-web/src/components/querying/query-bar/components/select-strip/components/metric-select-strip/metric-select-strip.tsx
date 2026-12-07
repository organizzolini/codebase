import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useMetricSelectStrip } from "../../../../../../../hooks/params/use-query-parameters/hooks/use-metric-select-strip/use-metric-select-strip";
import { StripChip } from "../../../../../../controls/chip/components/strip-chip/strip-chip";
import { QueryCascader } from "../../../../../../controls/query-cascader/query-cascader";
import { TagIcon } from "../../../../../../tags/tag-icon/tag-icon";
import { QueryStripBase } from "../../../query-strip-base/query-strip-base";
import { SelectIcon, TITLE } from "../../select-strip.constants";

import type { LayoutName } from "../../../../../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { StripFold } from "../../../query-strip-base/query-strip-base.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The layout whose metrics the link lists. */
export interface MetricSelectStripProperties {
  className?: string | undefined;
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  /** The layout the metrics are for; the Charts do not offer dates. */
  layout?: LayoutName | undefined;
}

// 🧩 Component

/** Renders the Select button, opening a searchable list of metrics to measure, with a chip per metric; one always stays. */
export function MetricSelectStrip(
  properties: Readonly<MetricSelectStripProperties>,
): ReactNode {
  const { className, fold, layout } = properties;

  // 🪝 Hooks
  const {
    catalog,
    expanded,
    handleMove,
    handleOnly,
    handlePick,
    handleRemove,
    items,
    metrics,
    value,
  } = useMetricSelectStrip({ layout });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStripBase
      className={className}
      fold={fold}
      names={metrics.flatMap((metric) => {
        const name = catalog.bySlug.get(metric)?.name;

        return name === undefined ? [] : [name];
      })}
      testId="metric-select-strip"
      title={TITLE}
      trigger={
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
            aria-label="Select metrics"
            className="w-80 max-w-[90vw] p-0"
          >
            <QueryCascader
              defaultExpanded={expanded}
              items={items}
              mode="tree"
              onValueChange={handlePick}
              placeholder="Select metrics"
              value={value}
              multiple
            />
          </PopoverContent>
        </Popover>
      }
    >
      {metrics.flatMap((metric, index) => {
        const descriptor = catalog.bySlug.get(metric);

        // Until the catalog is read, no metric has a name to show.
        return descriptor === undefined
          ? []
          : [
              <StripChip
                key={metric}
                icon={<TagIcon name={descriptor.icon} />}
                label={descriptor.name}
                onMoveLeft={
                  index === 0
                    ? undefined
                    : () => {
                        handleMove(index, -1);
                      }
                }
                onMoveRight={
                  index === metrics.length - 1
                    ? undefined
                    : () => {
                        handleMove(index, 1);
                      }
                }
                onOnly={
                  metrics.length === 1
                    ? undefined
                    : () => {
                        handleOnly(metric);
                      }
                }
                onRemove={
                  metrics.length === 1
                    ? undefined
                    : () => {
                        handleRemove(index);
                      }
                }
                placeholder="Select metrics"
              />,
            ];
      })}
    </QueryStripBase>
  );
}
