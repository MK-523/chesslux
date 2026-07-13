const assert = require("node:assert/strict");
const test = require("node:test");
const { buildColumnMap, parseCsvRow } = require("../../scripts/convertPuzzles.js");

test("reads official Lichess columns by header instead of fixed offsets", () => {
  const header = parseCsvRow(
    "PuzzleId,FEN,Moves,Rating,RatingDeviation,Popularity,NbPlays,Themes,GameUrl,OpeningTags"
  );
  const columns = buildColumnMap(header);
  assert.equal(columns.RatingDeviation, 4);
  assert.equal(columns.Themes, 7);
});
test("CSV parsing supports commas and escaped quotes inside quoted fields", () => {
  assert.deepEqual(parseCsvRow('alpha,"beta,gamma","say ""hi"""'), [
    "alpha", "beta,gamma", 'say "hi"',
  ]);
});
