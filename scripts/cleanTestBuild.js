const fs = require("fs");

fs.rmSync(".test-dist", { recursive: true, force: true });
