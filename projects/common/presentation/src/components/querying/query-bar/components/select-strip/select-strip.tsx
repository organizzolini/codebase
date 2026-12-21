import { ListChecks } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { nameOf, setSlice, toNodes, toPickFacets } from "../../query-bar.utilities";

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
  const { catalog, onChange, value } = properties;

  // 🏗 Setup
  const picked = [
    ...(value.selecting?.fields ?? []).map((slug) => ({
      name: nameOf(catalog.fields, slug),
      value: `${FIELD}${slug}`,
    })),
    ...(value.selecting?.tags ?? []).map((slug) => ({
      name: nameOf(catalog.tags, slug),
      value: `${TAG}${slug}`,
    })),
  ];

  // 💪 Handlers
  const handleChange = (next: readonly string[]): void => {
    const slugs = (prefix: string): string[] =>
      next
        .filter((entry) => entry.startsWith(prefix))
        .map((entry) => entry.slice(prefix.length));
    const fields = slugs(FIELD);
    const tags = slugs(TAG);

    onChange(
      setSlice(
        value,
        "selecting",
        fields.length + tags.length === 0 ? undefined : { fields, tags },
      ),
    );
  };

  // 🎨 Markup
  return (
    <QueryStrip
      model={{
        facets: toPickFacets(picked, (removed) => {
          handleChange(
            picked.map((pick) => pick.value).filter((entry) => entry !== removed),
          );
        }),
        icon: ListChecks,
        menu: {
          items: [
            {
              children: toNodes(catalog.fields, FIELD),
              label: "Fields",
              value: "fields",
            },
            {
              children: toNodes(catalog.tags, TAG),
              label: "Tags",
              value: "tags",
            },
          ],
          multiple: true,
          onValueChange: handleChange,
          value: picked.map((pick) => pick.value),
        },
        title: "Select",
      }}
    />
  );
}
