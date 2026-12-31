# What to declare in a template, per language

A language is chosen by file extension and decides what "the instance has this"
means. Every language enforces the same shape: the instance must carry
everything the template declares and may add whatever it likes. Declaring
something a language cannot see is wasted; declaring something it pins too
tightly is worse. Whatever a template declares is required in every instance
forever, so declare the minimum you want to standardize.

Where a placeholder with no supplied value is captured from: TypeScript through a node key
(string literal, declaration name, a call's first argument), JSON through string
values, Markdown through a node's text such as a heading, text through a whole
line. Python, Jupyter, and comments capture nothing.

## TypeScript — `.ts`, `.tsx`

Other script extensions (`.js`, `.mjs`) fall to plain text. Compared as a syntax
tree: every template declaration must exist _somewhere_ in the instance, and
class members may reorder freely. A node is identified by:

| Template construct | Matched on                                                                         |
| ------------------ | ---------------------------------------------------------------------------------- |
| Import, export     | the module specifier                                                               |
| Decorator          | the dotted callee, so `@Injectable()` matches `@Injectable`                        |
| Call statement     | callee plus first string argument, so `describe("a")` differs from `describe("b")` |
| Any string literal | its exact text                                                                     |
| Everything else    | the declaration name                                                               |

- **A string literal is pinned verbatim**, with no `TODO` escape. Keep wording out
  of a template unless it is a standard.
- **Function bodies are compared too**: each statement the template puts in one
  is required in the instance's matching body, matched by key or else by syntax
  kind. Keep logic out of a template body unless every instance needs it.
- **Comments are an ordered subsequence**: every template comment must appear in
  order, anything interleaved. Section markers are load-bearing, even between the
  last member and the closing brace. A comment containing `TODO` matches any.

## Python — `.py`

A syntax tree, superset requirement, descending less far: a module compares its
body, a class its decorators and body, a function **only its decorators** (bodies
are never entered). Identity: import by joined alias names, from-import by
module, class or function by name, string by value, call by callee, attribute by
name. Comments work as in TypeScript. Comparison runs in a subprocess, `python3`
or the configuration's `python: { command }`; if it cannot start, that is
reported as a difference.

## JSON — `.json`, `.jsonc`

Parsed permissively (comments fine); the template is a **subset requirement**.
Objects need every declared key, compared recursively, order irrelevant. Arrays
of scalars need each value _somewhere_; arrays of objects match each required
object to its best instance entry. Scalars compare exactly. Differences report a
**JSON path** such as `scripts.build[0]`.

## Markdown — `.md`

Parsed with GitHub extensions. Order is kept but not position-locked: each
template node may match any later sibling. Matched on: heading depth and text;
code block language and contents; link target and text; image target and alt;
list ordered-ness; table first-row column count; table row cell count; thematic
break nothing; anything else its rendered text. A heading is pinned by level and
wording both.

## Plain text — `.txt`, and every unclaimed extension

The floor, covering `.gitignore`, `Dockerfile`, `pyproject.toml`, `.env`.
**Duplicate-aware line containment**: each template line must appear in the
instance (twice if declared twice), order not enforced, lines not trimmed. Avoid
lines carrying values that legitimately vary.

## Jupyter notebooks — `.ipynb`

Composed from the languages above: the envelope compared as JSON (only
`metadata`, `nbformat`, `nbformat_minor`; `cells` excluded); cell counts checked
per kind; paired cells compared positionally _within kind_ (markdown via
markdown, code via Python, raw not compared). Inserting a markdown cell before a
required one shifts every later one, so put new cells after the declared ones.
Code cells need the same interpreter.
