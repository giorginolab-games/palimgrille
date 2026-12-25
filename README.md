# Palimgrille

One grid of letters, many messages: each mask with holes uncovers a different one. A browser-based generalization of the Cardan and turning grilles. The name joins *palimpsest* and *grille*.

Play: https://giorginolab-games.github.io/palimgrille/

## Features

- 1 to 12 messages in a grid from 2×2 to 20×20.
- Masks can share cells where their letters agree: None, Some or Many.
- Fit the grid to the texts, after about a second of optimizing how they overlap.
- Copy the grid and short mask codes for recipients, and read a grid you received.
- Save an A4 PDF of the grid, and one with a cut-out page per mask at the same scale.
- Copy the full puzzle, clear texts included, as JSON and restore it later.

Spaces, punctuation and accents are dropped. Readouts run left to right, top to bottom.

## How it works

Messages are placed one at a time in random order. For each, a dynamic program sums the weights of all order-preserving placements, then samples one. A free cell weighs 1, a cell that already holds the right letter weighs *s* (0, 3 or 60), and a conflicting cell weighs 0. If a message does not fit, the generator restarts with a new order and a larger *s*. Remaining cells get random filler.

This does not minimize the number of cells used, so very tight grids can fail even when a solution exists.

**Fit size to texts** does look for the minimum when shared letters are allowed. That is the shortest common supersequence problem, NP-hard for an arbitrary number of messages. A local search runs for up to a second: it takes out one or two messages, drops the cells no longer needed, and merges the messages back with an optimal pairwise alignment. It stops early if it reaches a proven lower bound. The grid is then sized to the result.

A mask code is `ROWSxCOLS:HEX`, one bit per cell in reading order, most significant bit first, padded with zeros.

## Security

This is a puzzle, not encryption. Anyone holding the grid and a mask can read that message, and filler is drawn partly from the messages' own letters.

## Development

Everything is in `index.html`, with no build step: open it in a browser. Run the tests with `node tests/logic.cjs`. Pushes to `main` deploy to GitHub Pages.

## Credit and licence

Created by Toni Giorgino - GiorginoLab. If you use Palimgrille or build on its method, please cite it: see `CITATION.cff`, or "Cite this repository" on GitHub.

- Code: [Apache License 2.0](LICENSE). Redistributions must keep the attribution in [NOTICE](NOTICE).
- The description of the method in this README: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Copyright 2026 Toni Giorgino - GiorginoLab.
