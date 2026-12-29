<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-measure:write` Nx target.

- **cut**: A part of the changes section replaced by something shorter, so the
  section fits its character limit. Made by `SectionFitService.shorten` in
  `section-fit.service.ts`.
- **piece**: One stretch of the changes section that can be cut on its own, such as
  one table row. Typed as `SectionPiece` in `section-fit.types.ts`.
- **shorter**: What a piece says once it is cut, `SectionPiece.shorter` in
  `section-fit.types.ts`; unset for a piece that is never cut.
- **unlisted**: A changed file that no listed item accounts for; a change report names it under "Also changed".
- **unnamed**: Of a table row, saying its names are not listed, its count and
  projects kept. Rendered by `ChangeTableService.renderTable` in
  `change-table.service.ts`.
- **unweighed**: A project whose bundle the baseline has a size of and this side does not, as nothing built it; a change report names it when the branch left it untouched.

<!-- coinagerie:end -->
