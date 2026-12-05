const assert = require("node:assert/strict");
const { once } = require("node:events");
const { randomUUID } = require("node:crypto");
const { spawn } = require("node:child_process");
const { setTimeout: delay } = require("node:timers/promises");
const { test } = require("node:test");
const { io } = require("../../client/node_modules/socket.io-client");

test("accounts, MySQL persistence and private real-time delivery", { timeout: 25000 }, async (t) => {
  assert.equal(process.env.DB_NAME, "chattersphere_test", "Use the dedicated test database");
  const { createServer } = require("node:net");
  const probe = createServer();
  probe.listen(0, "127.0.0.1");
  await once(probe, "listening");
  const port = probe.address().port;
  await new Promise((resolve) => probe.close(resolve));
  const server = spawn(process.execPath, ["app.js"], {
    env: { ...process.env, PORT: String(port), PEER_PORT: "off" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let startupErrors = "";
  server.stderr.setEncoding("utf8").on("data", (chunk) => {
    startupErrors = (startupErrors + chunk).slice(-1500);
  });
  t.after(() => server.kill());
  const base = "http://127.0.0.1:" + port;
  for (let retry = 0; retry < 80; retry++) {
    if (server.exitCode !== null) assert.fail("Backend exited before readiness. " + startupErrors);
    const health = await fetch(base + "/healthz").catch(() => null);
    if (health?.ok) break;
    if (retry === 79) assert.fail("Backend readiness timed out. " + startupErrors);
    await delay(150);
  }

  async function request(route, body, token) {
    const response = await fetch(base + "/api/v1/" + route, {
      method: body === undefined ? "GET" : "POST",
      headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) },
      body: JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  }

  const accounts = [];
  const User = require("../models/Schema");
  const Message = require("../models/MessagesSchema");
  const Chat = require("../models/SingleChatSchema");
  let groupId;
  t.after(async () => {
    try {
      if (groupId) {
        await Message.destroy({ where: { groupId } });
        await Chat.destroy({ where: { groupId } });
      }
      if (accounts.length) await User.destroy({ where: { id: accounts.map(({ userId }) => userId) } });
    } finally {
      await User.sequelize.close();
    }
  });
  const password = "Local integration test password!";
  for (const name of ["sender", "recipient", "observer"]) {
    const Email = name + "+" + randomUUID() + "@example.invalid";
    const signup = await request("signup", {
      Firstname: name, Lastname: "Test", Email, Password: password,
      ConfirmPassword: password, PhoneNumber: "1234567890",
    });
    assert.equal(signup.status, 200);
    accounts.push(signup.body.data);
    const id = signup.body.data.userId;
    await User.update({ profileSetup: true, userId: id }, { where: { id } });
  }

  const [sender, recipient, observer] = accounts;
  const login = await request("login", { Email: sender.Email, Password: password });
  assert.equal(login.body.success, true);
  const token = login.body.data.token;
  const info = await request("getUserInfo", undefined, token);
  assert.equal(info.body.data.id, sender.userId);
  assert.equal(Object.hasOwn(info.body.data, "Password"), false);
  assert.equal((await request("getUserInfo")).status, 401);
  assert.deepEqual((await request("getGroupinfo", {}, token)).body.data, []);

  const chat = await request("newChat", { Email: recipient.Email }, token);
  assert.equal(chat.status, 200);
  groupId = chat.body.data.groupId;
  assert.equal((await request("getGroupinfo", {}, recipient.token)).body.data[0].groupId, groupId);
  assert.deepEqual((await request("getGroupinfo", {}, observer.token)).body.data, []);

  async function connect(jwt) {
    const socket = io(base, { auth: { token: jwt }, reconnection: false });
    t.after(() => socket.disconnect());
    await once(socket, "connect", { signal: AbortSignal.timeout(4000) });
    return socket;
  }
  const senderSocket = await connect(token);
  const recipientSocket = await connect(recipient.token);
  const ready = once(senderSocket, "receivePeerId", { signal: AbortSignal.timeout(4000) });
  senderSocket.emit("join-groups", [groupId]);
  recipientSocket.emit("join-groups", [groupId]);
  // Allow both async membership queries to finish before exercising delivery.
  await delay(300);
  recipientSocket.emit("sendPeerId", { peerId: "integration-recipient", groupIds: [groupId], status: true });
  assert.equal((await ready)[0].groupId, groupId);

  const saved = await request("createMessage", { message: { groupId, content: "Synthetic message" } }, token);
  assert.equal(saved.status, 200);
  const message = saved.body.messageData;
  const incoming = once(recipientSocket, "Received-message", { signal: AbortSignal.timeout(4000) });
  senderSocket.emit("message", { data: message, groupId });
  assert.equal((await incoming)[0].id, message.id);
  assert.equal((await request("getPrevPrivateChat", { groupId }, recipient.token)).body.data[0].content, message.content);
  assert.equal((await request("getPrevPrivateChat", { groupId }, observer.token)).status, 404);
  assert.equal((await request("deleteMessage", { messageId: message.id }, recipient.token)).status, 200);
  assert.deepEqual((await request("getPrevPrivateChat", { groupId }, recipient.token)).body.data, []);
  assert.equal((await request("getPrevPrivateChat", { groupId }, token)).body.data.length, 1);
  assert.equal((await request("deleteMessage", { messageId: message.id, deleteFromEveryOne: true }, token)).status, 200);
  assert.deepEqual((await request("getPrevPrivateChat", { groupId }, token)).body.data, []);
});
