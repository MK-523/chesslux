import { Platform } from "react-native";

type Update = {
  evalCp: number | null;
  mate: number | null;
  bestMove: string | null;
};

type Listener = (u: Update) => void;

class Engine {
  private engine: any = null;
  private listeners: Listener[] = [];
  private state: Update = { evalCp: null, mate: null, bestMove: null };

  private ready = false;
  private pending: { fen: string; depth: number } | null = null;

  constructor() {
    if (Platform.OS === "web") {
      try {
        this.engine = new Worker("/engine/stockfish.worker.js");

        this.engine.onmessage = (e: any) => {
          const line = e?.data;
          if (typeof line === "string") this.handleLine(line);
        };

        this.engine.onerror = (err: any) => {
          console.error("Stockfish worker error:", err);
        };

        this.post("uci");
        this.post("isready");
        return;
      } catch (e) {
        console.error("Failed to create Stockfish worker:", e);
        this.engine = null;
        return;
      }
    }

    try {
      const mod = require("./vendor/stockfish.js");
      const Factory =
        typeof mod === "function"
          ? mod
          : mod && typeof mod.default === "function"
          ? mod.default
          : (global as any).STOCKFISH || (global as any).Stockfish || null;

      if (!Factory) return;

      this.engine = Factory();
      this.engine.onmessage = (e: any) => {
        const line = typeof e === "string" ? e : e?.data;
        if (typeof line === "string") this.handleLine(line);
      };

      this.post("uci");
      this.post("isready");
    } catch (e) {
      console.error("Native stockfish init error:", e);
      this.engine = null;
    }
  }

  private post(cmd: string) {
    if (!this.engine) return;
    try {
      this.engine.postMessage(cmd);
    } catch {}
  }

  private emit() {
    for (const fn of this.listeners) fn(this.state);
  }

  onUpdate(fn: Listener) {
    this.listeners.push(fn);
    fn(this.state);
    return () => {
      this.listeners = this.listeners.filter((x) => x !== fn);
    };
  }

  private handleLine(line: string) {
    if (line === "worker:ok") return;

    if (line.startsWith("worker:error:")) {
      console.error(line);
      return;
    }

    if (line === "readyok") {
      this.ready = true;
      if (this.pending) {
        const { fen, depth } = this.pending;
        this.pending = null;
        this.analyzeFen(fen, depth);
      }
      return;
    }

    if (line.includes("score mate")) {
      const m = line.match(/score mate (-?\d+)/);
      if (m) {
        this.state = { ...this.state, mate: parseInt(m[1], 10), evalCp: null };
        this.emit();
      }
      return;
    }

    if (line.includes("score cp")) {
      const m = line.match(/score cp (-?\d+)/);
      if (m) {
        this.state = { ...this.state, evalCp: parseInt(m[1], 10), mate: null };
        this.emit();
      }
      return;
    }

    if (line.startsWith("bestmove")) {
      const mv = line.split(" ")[1] ?? null;
      this.state = { ...this.state, bestMove: mv };
      this.emit();
    }
  }

  analyzeFen(fen: string, depth = 16) {
    if (!this.engine) return;

    if (!this.ready) {
      this.pending = { fen, depth };
      this.post("isready");
      return;
    }

    this.state = { evalCp: null, mate: null, bestMove: null };
    this.emit();

    this.post("stop");
    this.post("ucinewgame");
    this.post(`position fen ${fen}`);
    this.post(`go depth ${depth}`);
  }
}

export const stockfish = new Engine();
