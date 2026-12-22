import { ListChecks } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
  nameOf,
  toFold,
  toListOptions,
  toNodes,
  toReplaceMenu,
} from "../../query-bar.utilities";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryBarStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const FIELD = "field:";
const TAG = "tag:";

// 🧩 Component

/**
 * Renders the select strip: the fields and tags each item returns.
 */
export function SelectStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const { catalog, className, icon = ListChecks, onChange, value } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { fields, tags } = value.selecting ?? { fields: [], tags: [] };
  const values: string[] = [];
  const items: QueryMenuNode[] = [
    {
      children: toNodes(catalog.fields, FIELD),
      label: "Fields",
      value: "fields",
    },
    { children: toNodes(catalog.tags, TAG), label: "Tags", value: "tags" },
  ];
  const kinds = [
    { key: "fields", options: catalog.fields, prefix: FIELD, slugs: fields },
    { key: "tags", options: catalog.tags, prefix: TAG, slugs: tags },
  ] as const;

  for (const { prefix, slugs } of kinds) {
    for (const slug of slugs) {
      values.push(`${prefix}${slug}`);
    }
  }

  // 💪 Handlers
  // Both lists empty selects nothing, where no selection selects everything.
  // Selecting keeps the page, so this needs no `setSlice`.
  const handleChange = (next: readonly string[]): void => {
    const picked: { fields: string[]; tags: string[] } = {
      fields: [],
      tags: [],
    };

    for (const entry of next) {
      if (entry.startsWith(FIELD)) {
        picked.fields.push(entry.slice(FIELD.length));
      } else if (entry.startsWith(TAG)) {
        picked.tags.push(entry.slice(TAG.length));
      }
    }

    onChange({ ...value, selecting: picked });
  };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const { key, options, prefix, slugs } of kinds) {
    for (const [index, slug] of slugs.entries()) {
      const current = `${prefix}${slug}`;
      // A pick moves among its own kind, since fields are listed before tags.
      const moves = toListOptions(slugs, index, (next) => {
        const selecting = { fields, tags };

        onChange({ ...value, selecting: { ...selecting, [key]: next } });
      });

      facets.push({
        key: current,
        label: nameOf(options, slug),
        menu: toReplaceMenu(items, { current, picked: values }, (next) => {
          handleChange(
            values.map((entry) => (entry === current ? next : entry)),
          );
        }),
        options: {
          ...toListOptions(values, values.indexOf(current), handleChange),
          onMoveLeft: moves.onMoveLeft,
          onMoveRight: moves.onMoveRight,
        },
      });
    }
  }

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
      className={className}
      fold={toFold(properties, "select")}
      model={{
        facets,
        icon,
        menu: {
          items,
          multiple: true,
          onValueChange: handleChange,
          value: values,
        },
        title: "Select",
      }}
    />
  );
}
