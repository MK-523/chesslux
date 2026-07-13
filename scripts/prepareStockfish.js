const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const packageRoot = path.dirname(require.resolve("stockfish/package.json"));
const sourceDirectory = path.join(packageRoot, "src");
const destinationDirectory = path.join(projectRoot, "public", "engine");
const engineBase = "stockfish-17.1-lite-single";
const javascript = findOne(sourceDirectory, /^stockfish-17\.1-lite-single-[a-f0-9]+\.js$/);
const wasm = javascript.replace(/\.js$/, ".wasm");
if (!fs.existsSync(wasm)) throw new Error(`Stockfish WASM pair is incomplete: ${wasm}`);

fs.mkdirSync(destinationDirectory, { recursive: true });
copyIfChanged(javascript, path.join(destinationDirectory, `${engineBase}.js`));
copyIfChanged(wasm, path.join(destinationDirectory, `${engineBase}.wasm`));
copyIfChanged(
  path.join(packageRoot, "Copying.txt"),
  path.join(destinationDirectory, "STOCKFISH-GPL-3.0.txt")
);
console.log("Stockfish 17.1 web assets are prepared.");

function findOne(directory, pattern) {
  const matches = fs.readdirSync(directory)
    .filter((name) => pattern.test(name))
    .map((name) => path.join(directory, name));
  if (matches.length !== 1) {
    throw new Error(`Expected one Stockfish asset matching ${pattern}, found ${matches.length}.`);
  }
  return matches[0];
}
function copyIfChanged(source, destination) {
  const same = fs.existsSync(destination) &&
    fs.readFileSync(source).equals(fs.readFileSync(destination));
  if (!same) fs.copyFileSync(source, destination);
}
