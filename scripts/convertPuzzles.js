const fs = require("fs");
const path = require("path");
const readline = require("readline");

const args = parseArgs(process.argv.slice(2));
const input = path.resolve(args.input ?? "lichess_db_puzzle.csv");
const output = path.resolve(args.output ?? "src/chess/puzzles/puzzles.small.json");
const max = readInteger(args.max, 5000, "--max");
const minRating = readInteger(args["min-rating"], 900, "--min-rating");
const maxRating = readInteger(args["max-rating"], 2000, "--max-rating");
const allowedThemes = args.themes
  ? new Set(args.themes.split(",").map((theme) => theme.trim()).filter(Boolean)) : null;
const REQUIRED_COLUMNS = ["PuzzleId", "FEN", "Moves", "Rating", "Themes"];

async function main() {
  if (!fs.existsSync(input)) throw new Error(`Input file does not exist: ${input}`);
  const reader = readline.createInterface({
    input: fs.createReadStream(input, { encoding: "utf8" }), crlfDelay: Infinity,
  });
  let columns = null;
  const puzzles = [];
  let skipped = 0;
  for await (const line of reader) {
    if (!line.trim()) continue;
    const row = parseCsvRow(line);
    if (!columns) { columns = buildColumnMap(row); continue; }
    const rating = Number.parseInt(row[columns.Rating], 10);
    const themes = (row[columns.Themes] ?? "").split(/\s+/).filter(Boolean);
    const solutionUci = (row[columns.Moves] ?? "").split(/\s+/).filter(Boolean);
    if (!Number.isFinite(rating) || rating < minRating || rating > maxRating ||
      solutionUci.length < 2 || solutionUci.length % 2 !== 0 ||
      (allowedThemes && !themes.some((theme) => allowedThemes.has(theme)))) {
      skipped += 1;
      continue;
    }
    puzzles.push({
      id: row[columns.PuzzleId], fen: row[columns.FEN], solutionUci, rating, themes,
    });
    if (puzzles.length >= max) break;
  }
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, `${JSON.stringify(puzzles, null, 2)}\n`, "utf8");
  console.log(`Wrote ${puzzles.length} puzzles to ${output} (${skipped} filtered or malformed rows).`);
}
function buildColumnMap(header) {
  const map = Object.fromEntries(header.map((name, index) => [name.replace(/^\uFEFF/, ""), index]));
  const missing = REQUIRED_COLUMNS.filter((name) => map[name] === undefined);
  if (missing.length) throw new Error(`CSV is missing required columns: ${missing.join(", ")}`);
  return map;
}
function parseCsvRow(line) {
  const fields = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') { field += '"'; index += 1; }
      else quoted = !quoted;
    } else if (character === "," && !quoted) { fields.push(field); field = ""; }
    else field += character;
  }
  if (quoted) throw new Error("CSV contains an unterminated quoted field.");
  fields.push(field);
  return fields;
}
function parseArgs(values) {
  const parsed = {};
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index];
    if (!value.startsWith("--")) throw new Error(`Unexpected argument: ${value}`);
    const key = value.slice(2);
    const next = values[index + 1];
    if (!next || next.startsWith("--")) throw new Error(`Missing value for ${value}`);
    parsed[key] = next;
    index += 1;
  }
  return parsed;
}
function readInteger(value, fallback, flag) {
  if (value === undefined) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed < 0) throw new Error(`${flag} must be a non-negative integer.`);
  return parsed;
}
if (require.main === module) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
module.exports = { buildColumnMap, parseCsvRow };
