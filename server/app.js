require("dotenv").config();

const { createServer } = require("node:http");
const { randomUUID } = require("node:crypto");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { PeerServer } = require("peer");
const cloudinary = require("./config/cloudinary");
const sequelize = require("./config/dbConnect");
const router = require("./routers/router");
const initializeSocket = require("./SocketIO/socket");

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: process.env.FRONT_END_BASEURL, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: "32kb" }));
app.get("/healthz", (_req, res) => res.json({ status: "ok" }));
app.use("/api/v1", router);
app.use((error, _req, res, _next) => {
  const status = [400, 413].includes(error.status) ? error.status : 500;
  const message = {
    400: "Invalid request",
    413: "Request is too large",
    500: "Internal server error",
  }[status];
  res.status(status).json({ success: false, message });
});

const server = createServer(app);
initializeSocket(server);

function startPeerServer() {
  if (process.env.PEER_PORT === "off") return;
  PeerServer({
    port: Number(process.env.PEER_PORT || 9000),
    path: "/myapp",
    generateClientId: randomUUID,
  });
}

async function start() {
  if (!process.env.JWT_SECRETE || !process.env.FRONT_END_BASEURL) {
    throw new Error("JWT_SECRETE and FRONT_END_BASEURL are required");
  }

  cloudinary.cloudinaryConnect();
  await sequelize.authenticate();
  await sequelize.sync();
  const port = Number(process.env.PORT || 8000);
  server.listen(port, () => console.log("Server listening on port", port));
  startPeerServer();
}

start().catch(async (error) => {
  console.error("Server startup failed. Check environment settings and MySQL connectivity.", error.name);
  process.exitCode = 1;
  await sequelize.close();
});
