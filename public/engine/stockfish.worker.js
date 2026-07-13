try {
  importScripts("./stockfish-17.1-lite-single.js");
  postMessage("worker:ok");
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  postMessage(`worker:error: ${message}`);
}
