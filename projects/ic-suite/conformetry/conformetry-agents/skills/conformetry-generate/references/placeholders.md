# Writing a template: layout and placeholders

**A template that should produce a folder contains that folder**; its instance
path is then the folder's _parent_. A template producing loose files holds them
at its root. Get this wrong and output lands one level off.

## Placeholders

Rendering is mustache with HTML escaping off: write `{{field}}`, never
`{{{field}}}`. Paths use the same braces: `{{nameKebabCase}}.service.ts` renders
to `orders.service.ts`. Four case variants derive from the `name` input, or the
generator's name when none is given:

| Placeholder          | `search bar` becomes |
| -------------------- | -------------------- |
| `{{nameCamelCase}}`  | `searchBar`          |
| `{{nameKebabCase}}`  | `search-bar`         |
| `{{namePascalCase}}` | `SearchBar`          |
| `{{nameSnakeCase}}`  | `search_bar`         |

Explicit inputs and configured substitutions apply _last_, so they beat a
derived variant of the same name.

**Generation refuses a placeholder nobody supplied** (`MissingSubstitutionError`
naming the placeholder and file). **Validation reads it from the instance
instead:** it renders a random stand-in, and where a template node holding it
aligns with an instance node, that node's text is captured (first capture wins,
in file then document order). With no alignment it reports `Could not infer
{{path}}` and the instance fails at any threshold.

- `name` and its variants are never inferred; they come from the instance path.
- A configured `substitutions` value always beats inference.
- Capture follows each language (a TypeScript node key, a JSON value, a Markdown
  node's text, a text line). Python, Jupyter, comments, and file paths capture
  nothing, so a placeholder used only there must be supplied.

Adding a placeholder is safe for validation only when every instance shows the
value somewhere the comparison aligns; otherwise add the substitution in the
same change. Three things stay permissive, as a way to ask for something optional:

- **Section tags**: `{{#owner}}Owner: {{owner}}{{/owner}}` renders nothing when
  `owner` is empty, as an optional input left out is. Interpolate inside the
  section, never outside. Validation infers an `owner` nobody supplied, so an
  instance without that text needs `substitutions: { owner: "" }`.
- **A section on a name nothing interpolates**, such as `{{#project}}`, is left
  out when that name is absent. Validation supplies no `project`, so the section
  holds text only generation writes: nothing in it is compared, and its
  placeholders need no value. A misspelled name is left out just as quietly.
- **A supplied empty value**: `substitutions: { owner: "" }` is an answer; only an
  absent key is a hole.

Never put a dot in a placeholder's name. Mustache reads `{{user.name}}` as a path
into an object, and every substitution is a flat name, so it writes nothing, and
validation always reports it.

**There is no conditional-file mechanism.** Every file in the tree is rendered
and written; a path rendered from an empty placeholder yields an empty segment,
not a skipped file.

## Marking a value as free

A comment containing `TODO` is satisfied by any instance comment. **Strings have
no equivalent**: a string in a template is required verbatim by every instance,
so leave placeholder wording out of the template.
