import { Chess } from "chess.js";

export type PgnParseResult =
  | { ok: true; moves: string[]; headers: Record<string, string> }
  | { ok: false; moves: []; headers: {}; error: string };

export function parsePgn(pgn: string): PgnParseResult {
  if (!pgn.trim()) {
    return { ok: false, moves: [], headers: {}, error: "Paste a PGN to analyze." };
  }
  try {
    const chess = new Chess();
    chess.loadPgn(pgn, { strict: false });
    const moves = chess.history();
    if (moves.length === 0) {
      return {
        ok: false,
        moves: [],
        headers: {},
        error: "The PGN does not contain any legal moves.",
      };
    }
    return { ok: true, moves, headers: chess.getHeaders() };
  } catch (error) {
    return {
      ok: false,
      moves: [],
      headers: {},
      error: error instanceof Error ? error.message : "The PGN could not be parsed.",
    };
  }
}

export function loadPgnToSanMoves(pgn: string): string[] {
  const result = parsePgn(pgn);
  return result.ok ? result.moves : [];
}
