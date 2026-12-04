import { useMemo } from "react";

import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useMetricCatalog } from "../../../../../../../hooks/use-metric-layout/hooks/use-metric-catalog/use-metric-catalog";
import { useSelecting } from "../../../../../../../hooks/use-query-params/hooks/use-selecting/use-selecting";
import { moveListItem } from "../../../../../../controls/chip/components/chip-menu/chip-menu.utilities";
import { StripChip } from "../../../../../../controls/chip/components/strip-chip/strip-chip";
import { QueryCascader } from "../../../../../../controls/query-cascader/query-cascader";
import { METRIC_BRANCHES } from "../../../../../../layouts/metrics/metrics.constants";
import {
  getMetricOptions,
  resolveMetrics,
} from "../../../../../../layouts/metrics/metrics.utilities";
import { TagIcon } from "../../../../../../tags/tag-icon/tag-icon";
import { QueryStripBase } from "../../../query-strip-base/query-strip-base";
import { SelectIcon, TITLE } from "../../select-strip.constants";

import { toMetricList, toMetricValue } from "./metric-select-strip.utilities";

import type { LayoutName } from "../../../../../../../hooks/use-layout-params/layout-names.types";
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
  const { catalog } = useMetricCatalog();
  const { handleMetricsChange: change, metrics: linked } = useSelecting();
  const metrics = resolveMetrics(catalog, layout, linked);
  const items = useMemo(
    () => getMetricOptions(catalog, layout),
    [catalog, layout],
  );

  // 🏗 Setup
  const expanded = METRIC_BRANCHES.map((branch) => branch.value);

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
              onValueChange={(next) => {
                change(toMetricList(next, metrics));
              }}
              placeholder="Select metrics"
              value={toMetricValue(metrics, items)}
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
                        change(moveListItem(metrics, index, -1));
                      }
                }
                onMoveRight={
                  index === metrics.length - 1
                    ? undefined
                    : () => {
                        change(moveListItem(metrics, index, 1));
                      }
                }
                onOnly={
                  metrics.length === 1
                    ? undefined
                    : () => {
                        change([metric]);
                      }
                }
                onRemove={
                  metrics.length === 1
                    ? undefined
                    : () => {
                        change(metrics.filter((_entry, at) => at !== index));
                      }
                }
                placeholder="Select metrics"
              />,
            ];
      })}
    </QueryStripBase>
  );
}
