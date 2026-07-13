import { Chess, Move, Square } from "chess.js";

export type Promotion = "q" | "r" | "b" | "n";
export type MoveSource = "user" | "system";

export type PlayedMove = { ok: true; move: Move; uci: string };
export type MoveFailure = { ok: false; error: string };
export type MoveResult = PlayedMove | MoveFailure;
export type PositionResult =
  | { ok: true; chess: Chess }
  | { ok: false; error: string };
export type ReplayResult =
  | { ok: true; chess: Chess; moves: string[] }
  | { ok: false; chess: Chess; moves: string[]; error: string };

const UCI_PATTERN = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/i;

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function normalizeUci(uci: string): string | null {
  const match = UCI_PATTERN.exec(uci.trim());
  if (!match) return null;
  return `${match[1].toLowerCase()}${match[2].toLowerCase()}${
    match[3]?.toLowerCase() ?? ""
  }`;
}

export function createPosition(fen?: string): PositionResult {
  try {
    return { ok: true, chess: fen ? new Chess(fen) : new Chess() };
  } catch (error) {
    return { ok: false, error: errorMessage(error, "Invalid chess position.") };
  }
}

export function playMove(
  chess: Chess,
  from: string,
  to: string,
  promotion: Promotion = "q"
): MoveResult {
  try {
    const move = chess.move({ from: from as Square, to: to as Square, promotion });
    return {
      ok: true,
      move,
      uci: `${move.from}${move.to}${move.promotion ?? ""}`,
    };
  } catch (error) {
    return { ok: false, error: errorMessage(error, "Illegal move.") };
  }
}

export function playUci(chess: Chess, uci: string): MoveResult {
  const normalized = normalizeUci(uci);
  if (!normalized) return { ok: false, error: "Invalid UCI move." };
  return playMove(
    chess,
    normalized.slice(0, 2),
    normalized.slice(2, 4),
    (normalized[4] as Promotion | undefined) ?? "q"
  );
}

export function replaySanMoves(moves: string[]): ReplayResult {
  const chess = new Chess();
  const accepted: string[] = [];
  for (const san of moves) {
    try {
      const move = chess.move(san);
      accepted.push(move.san);
    } catch (error) {
      return {
        ok: false,
        chess,
        moves: accepted,
        error: errorMessage(error, `Invalid SAN move: ${san}`),
      };
    }
  }
  return { ok: true, chess, moves: accepted };
}
