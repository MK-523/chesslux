# Third-party notices

ChessLux depends on open-source software and open chess data. The npm lockfile
remains the authoritative inventory of JavaScript dependencies.

## Stockfish.js 17.1

- Package: `stockfish@17.1.0`
- Upstream: <https://github.com/nmrugg/stockfish.js>
- Engine upstream: <https://github.com/official-stockfish/Stockfish>
- License: GNU General Public License, version 3
- Local license copy: [`licenses/STOCKFISH-GPL-3.0.txt`](licenses/STOCKFISH-GPL-3.0.txt)

`npm run prepare:engine` copies the lite, single-threaded Stockfish.js worker and
its WASM binary from the installed package into `public/engine`. It also places
the GPL text beside the deployed files. Anyone distributing a modified build
must review and satisfy the GPL's source and notice requirements. This notice
is not legal advice.

The older file at `src/chess/engine/vendor/stockfish.js` is retained for
repository history but is not copied into or used by current builds.

## chess.js 1.4.0

- Upstream: <https://github.com/jhlywa/chess.js>
- License: BSD 2-Clause
- Local license copy: [`licenses/CHESS_JS_BSD-2-CLAUSE.txt`](licenses/CHESS_JS_BSD-2-CLAUSE.txt)

## Lichess puzzle database

- Source and format: <https://database.lichess.org/#puzzles>
- Dedication: Creative Commons CC0 1.0
- Local notice: [`licenses/LICHESS_PUZZLES_CC0.txt`](licenses/LICHESS_PUZZLES_CC0.txt)

The bundled 5,000-record snapshot contains puzzle positions and solution lines
derived from the Lichess open database. ChessLux is not affiliated with or
endorsed by Lichess.
