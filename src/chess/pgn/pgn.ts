import { Chess } from "chess.js";

export function loadPgnToSanMoves(pgn: string): string[] {
  const c = new Chess();
  const ok = c.loadPgn(pgn, { sloppy: true } as any);
  if (!ok) return [];
  return c.history();
}
