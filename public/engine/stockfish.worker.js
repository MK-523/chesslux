importScripts("/engine/stockfish.js");

const Factory =
  self.STOCKFISH ||
  self.Stockfish ||
  self.stockfish ||
  self.stockFish ||
  null;

if (!Factory) {
  postMessage("worker:error: no Stockfish factory found on global scope");
} else {
  const sf = Factory();

  sf.onmessage = (e) => {
    postMessage(e && e.data ? e.data : e);
  };

  onmessage = (e) => {
    sf.postMessage(e.data);
  };

  postMessage("worker:ok");
}
