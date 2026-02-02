const fs = require("fs");
const readline = require("readline");

const INPUT = "lichess_db_puzzle.csv";
const OUTPUT = "puzzles.json";

const MAX = 5000;
const MIN_RATING = 900;
const MAX_RATING = 2000;

const THEME_WHITELIST = null;
// Example: only these themes
// const THEME_WHITELIST = new Set(["mate", "fork", "pin", "skewer", "hangingPiece", "backRankMate"]);

async function main() {
  const inStream = fs.createReadStream(INPUT, { encoding: "utf8" });
  const rl = readline.createInterface({ input: inStream, crlfDelay: Infinity });

  const out = fs.createWriteStream(OUTPUT, { encoding: "utf8" });
  out.write("[\n");

  let first = true;
  let count = 0;
  let lineNo = 0;

  for await (const line of rl) {
    lineNo++;
    if (lineNo === 1) continue; // header

    if (!line) continue;

    const row = splitCSV(line);
    if (!row || row.length < 5) continue;

    const id = row[0];
    const fen = row[1];
    const movesStr = row[2];
    const rating = parseInt(row[3], 10);
    const themesStr = row[4] || "";

    if (!Number.isFinite(rating)) continue;
    if (rating < MIN_RATING || rating > MAX_RATING) continue;

    if (THEME_WHITELIST) {
      const themes = themesStr.split(" ").filter(Boolean);
      let ok = false;
      for (const th of themes) {
        if (THEME_WHITELIST.has(th)) {
          ok = true;
          break;
        }
      }
      if (!ok) continue;
    }

    const puzzle = {
      id,
      fen,
      solutionUci: movesStr.split(" ").filter(Boolean),
      rating,
      themes: themesStr.split(" ").filter(Boolean),
    };

    if (!first) out.write(",\n");
    first = false;
    out.write(JSON.stringify(puzzle));

    count++;
    if (count >= MAX) break;
  }

  out.write("\n]\n");
  out.end();

  console.log(`Wrote ${count} puzzles to ${OUTPUT}`);
}

function splitCSV(line) {
  // The Lichess puzzle CSV is simple: fields don't contain commas in practice
  // (FEN and Moves use spaces/slashes). This split is usually sufficient.
  // If you ever hit a weird edge case, we can swap to a full CSV parser.
  return line.split(",");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
