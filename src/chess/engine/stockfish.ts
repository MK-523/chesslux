import { Platform } from "react-native";

export type EngineStatus = "loading" | "ready" | "unavailable";
export type EngineUpdate = {
  status: EngineStatus;
  message: string;
  evalCp: number | null;
  mate: number | null;
  bestMove: string | null;
};
type Listener = (update: EngineUpdate) => void;

class Engine {
  private engine: Worker | null = null;
  private listeners: Listener[] = [];
  private state: EngineUpdate = {
    status: "loading", message: "Starting Stockfish…",
    evalCp: null, mate: null, bestMove: null,
  };
  private ready = false;
  private pending: { fen: string; depth: number } | null = null;
  private startupTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (Platform.OS !== "web") {
      this.state = {
        ...this.state,
        status: "unavailable",
        message: "Local play and puzzles work on native. Engine analysis is currently web-only.",
      };
      return;
    }
    try {
      this.engine = new Worker(
        "/engine/stockfish.worker.js#/engine/stockfish-17.1-lite-single.wasm"
      );
      this.engine.onmessage = (event: MessageEvent) => {
        if (typeof event.data === "string") this.handleLine(event.data);
      };
      this.engine.onerror = () => {
        this.markUnavailable("Stockfish could not be loaded. PGN review is still available.");
      };
      this.startupTimer = setTimeout(() => {
        if (!this.ready) {
          this.markUnavailable("Stockfish timed out while starting. PGN review is still available.");
        }
      }, 12_000);
      this.post("uci");
      this.post("isready");
    } catch {
      this.markUnavailable("This browser cannot start the Stockfish worker.");
    }
  }

  private post(command: string) {
    if (!this.engine) return;
    try { this.engine.postMessage(command); }
    catch { this.markUnavailable("Stockfish stopped responding."); }
  }
  private emit() { for (const listener of this.listeners) listener(this.state); }
  private markUnavailable(message: string) {
    this.ready = false;
    this.pending = null;
    if (this.startupTimer) clearTimeout(this.startupTimer);
    this.startupTimer = null;
    this.engine?.terminate();
    this.engine = null;
    this.state = {
      status: "unavailable", message, evalCp: null, mate: null, bestMove: null,
    };
    this.emit();
  }
  onUpdate(listener: Listener) {
    this.listeners.push(listener);
    listener(this.state);
    return () => {
      this.listeners = this.listeners.filter((candidate) => candidate !== listener);
    };
  }
  private handleLine(rawLine: string) {
    const line = rawLine.trim();
    if (!line || line === "worker:ok") return;
    if (line.startsWith("worker:error:")) {
      this.markUnavailable(line.replace("worker:error:", "").trim());
      return;
    }
    if (line === "readyok") {
      this.ready = true;
      if (this.startupTimer) clearTimeout(this.startupTimer);
      this.startupTimer = null;
      this.state = { ...this.state, status: "ready", message: "Stockfish is ready." };
      this.emit();
      if (this.pending) {
        const pending = this.pending;
        this.pending = null;
        this.analyzeFen(pending.fen, pending.depth);
      }
      return;
    }
    const mateMatch = line.match(/score mate (-?\d+)/);
    if (mateMatch) {
      this.state = { ...this.state, mate: Number.parseInt(mateMatch[1], 10), evalCp: null };
      this.emit();
    }
    const scoreMatch = line.match(/score cp (-?\d+)/);
    if (scoreMatch) {
      this.state = { ...this.state, evalCp: Number.parseInt(scoreMatch[1], 10), mate: null };
      this.emit();
    }
    if (line.startsWith("bestmove")) {
      const bestMove = line.split(/\s+/)[1];
      this.state = { ...this.state, bestMove: bestMove || null };
      this.emit();
    }
  }
  analyzeFen(fen: string, depth = 16): boolean {
    if (this.state.status === "unavailable" || !this.engine) return false;
    if (!this.ready) {
      this.pending = { fen, depth };
      this.post("isready");
      return true;
    }
    this.state = {
      ...this.state,
      message: "Analyzing the current position…",
      evalCp: null, mate: null, bestMove: null,
    };
    this.emit();
    this.post("stop");
    this.post(`position fen ${fen}`);
    this.post(`go depth ${Math.min(22, Math.max(1, depth))}`);
    return true;
  }
}

export const stockfish = new Engine();
