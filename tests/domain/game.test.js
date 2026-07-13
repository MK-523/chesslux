const assert = require("node:assert/strict");
const test = require("node:test");
const { Chess } = require("chess.js");
const { createPosition, normalizeUci, playUci, replaySanMoves } =
  require("../../.test-dist/chess/domain/game.js");

test("normalizes valid UCI and rejects invalid notation", () => {
  assert.equal(normalizeUci(" E7E8Q "), "e7e8q");
  assert.equal(normalizeUci("e2-e4"), null);
});
test("plays legal moves without throwing on illegal moves", () => {
  const chess = new Chess();
  assert.equal(playUci(chess, "e2e4").ok, true);
  const illegal = playUci(chess, "e2e5");
  assert.equal(illegal.ok, false);
  assert.match(illegal.error, /invalid move|illegal/i);
});
test("supports explicit UCI promotion", () => {
  const position = createPosition("8/P7/8/8/8/8/7k/4K3 w - - 0 1");
  assert.equal(position.ok, true);
  if (!position.ok) return;
  const result = playUci(position.chess, "a7a8n");
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.move.promotion, "n");
});
test("replays SAN and returns the accepted prefix for bad input", () => {
  const good = replaySanMoves(["e4", "e5", "Nf3"]);
  assert.equal(good.ok, true);
  assert.deepEqual(good.moves, ["e4", "e5", "Nf3"]);
  const bad = replaySanMoves(["e4", "not-a-move"]);
  assert.equal(bad.ok, false);
  assert.deepEqual(bad.moves, ["e4"]);
});
