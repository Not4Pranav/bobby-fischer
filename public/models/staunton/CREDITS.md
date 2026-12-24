# 3D pieces — Staunton STL set

The six piece models in this folder are the Staunton design files from the
**clarkerubber/Staunton-Pieces** repository on GitHub:

- Repository: https://github.com/clarkerubber/Staunton-Pieces
- Source files: `Source/Staunton/King/King.STL`, `Queen/Queen.STL`, `Bishop/Bishop.STL`, `Knight/Knight.STL`, `Rook/Rook.STL` and `Pawn/Pawn.STL` (branch `master`, fetched July 2025).
- Local names: `king.stl`, `queen.stl`, `bishop.stl`, `knight.stl`, `rook.stl`, `pawn.stl`.

## Licence

MIT License — Copyright (c) 2014 clarkerubber. The full licence text is in
`LICENSE.txt` in this folder. The repository's MIT licence is the only licence
statement attached to the files.

## What this archive changes

The STL files are unmodified. At runtime, each loaded mesh is rotated upright
(if its source is Z-up), centred, scaled to a common board-square height and
given wrapped wood-grain UVs so the existing boxwood/ebony materials apply.
The source repo also includes SolidWorks parts, drawings and renders for the
same set; only the STL pieces are used here.

The original repository uses the name “Staunton-Pieces” and does not claim that
it is an exact replica of any particular antique set. The board geometry in
this archive is original procedural work and does not come from this repository.
