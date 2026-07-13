const assert = require("node:assert/strict");
const test = require("node:test");
const { parsePgn } = require("../../.test-dist/chess/pgn/pgn.js");

test("parses headers and SAN moves from a normal PGN", () => {
  const result = parsePgn('[Event "Friendly"]\n[White "Ada"]\n[Black "Grace"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6');
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.headers.Event, "Friendly");
  assert.deepEqual(result.moves, ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6"]);
});
test("reports empty and malformed PGNs", () => {
  assert.equal(parsePgn("  ").ok, false);
  assert.equal(parsePgn("1. e4 e5 2. ThisIsNotChess").ok, false);
});
