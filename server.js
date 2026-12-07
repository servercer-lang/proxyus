import express from "express";
import { createServer } from "node:http";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { uvPath } from "@titaniumnetwork-dev/ultraviolet";
import { libcurlPath } from "@mercuryworkshop/libcurl-transport";
import { baremuxPath } from "@mercuryworkshop/bare-mux/node";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const app = express();
const PORT = parseInt(process.env.PORT || "8080", 10);

app.set("view engine", "ejs");
app.set("views", join(__dirname, "views"));

// Allow the Service Worker to control /core/view/ cleanly
app.use("/core/", (req, res, next) => {
  res.setHeader("Service-Worker-Allowed", "/");
  next();
});

// Serve custom core files first, then library assets under neutral paths
app.use("/core/", express.static(join(__dirname, "public/core")));
app.use("/core/", express.static(uvPath));
app.use("/net/", express.static(libcurlPath));
app.use("/mux/", express.static(baremuxPath));

app.get("/", (req, res) => {
  res.render("index");
});

const server = createServer(app);

server.on("upgrade", (req, socket, head) => {
  if (req.url.endsWith("/sync/")) {
    wisp.routeRequest(req, socket, head);
  } else {
    socket.end();
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});