import express from "express";
import { createServer } from "node:http";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { uvPath } from "@titaniumnetwork-dev/ultraviolet";
import { epoxyPath } from "@mercuryworkshop/epoxy-transport";
import { baremuxPath } from "@mercuryworkshop/bare-mux/node";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const app = express();
const PORT = parseInt(process.env.PORT || "8080", 10);

// View engine
app.set("view engine", "ejs");
app.set("views", join(__dirname, "views"));

// Security & cross-origin headers required for SharedArrayBuffer / Epoxy WASM
app.use((req, res, next) => {
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
  next();
});

// Serve custom public files first (overrides default uv.config.js)
app.use(express.static(join(__dirname, "public")));

// Serve proxy core libraries from node_modules
app.use("/uv/", express.static(uvPath));
app.use("/epoxy/", express.static(epoxyPath));
app.use("/baremux/", express.static(baremuxPath));

// Main browser interface
app.get("/", (req, res) => {
  res.render("index");
});

// Create HTTP server and attach Wisp WebSocket handler
const server = createServer(app);

server.on("upgrade", (req, socket, head) => {
  if (req.url.endsWith("/wisp/")) {
    wisp.routeRequest(req, socket, head);
  } else {
    socket.end();
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Proxy server running on port ${PORT}`);
});
