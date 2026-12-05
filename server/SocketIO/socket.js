const { Server } = require("socket.io");
const { verifyToken } = require("../middlewares/authentication");
const { findChat } = require("../controllers/SingleChatController");
const Message = require("../models/MessagesSchema");

const chatRoom = (groupId) => "chat:" + groupId;
const userRoom = (id) => "user:" + id;

module.exports = function initializeSocket(server) {
  const origin = process.env.FRONT_END_BASEURL;
  const io = new Server(server, {
    cors: { origin, credentials: true },
    allowRequest: (req, callback) => callback(null, !req.headers.origin || req.headers.origin === origin),
    maxHttpBufferSize: 32 * 1024,
  });

  io.use((socket, next) => {
    try {
      socket.data.identity = verifyToken(socket.handshake.auth.token);
      next();
    } catch {
      next(new Error("Sign in required"));
    }
  });

  io.on("connection", (socket) => {
    const { userId, exp } = socket.data.identity;
    socket.join(userRoom(userId));
    const expiry = setTimeout(() => socket.disconnect(true), Math.max(0, exp * 1000 - Date.now()));
    socket.once("disconnect", () => clearTimeout(expiry));

    const listen = (event, handler) => {
      socket.on(event, async (payload) => {
        try {
          if (Date.now() < exp * 1000) await handler(payload);
        } catch {
          socket.emit("operation-error", { event });
        }
      });
    };
    const inChat = async (groupId, action) => {
      const chat = await findChat(groupId, userId);
      if (chat && socket.connected) await action(chatRoom(chat.groupId), chat);
    };
    const forGroups = async (ids, action) => {
      if (!Array.isArray(ids)) return;
      for (const id of new Set(ids.slice(0, 200))) await inChat(id, action);
    };

    async function joinChat(room, chat) {
      if (socket.rooms.has(room)) return;
      await socket.join(room);
      for (const member of await io.in(room).fetchSockets()) {
        if (member.id !== socket.id && member.data.peerId) {
          socket.emit("receivePeerId", {
            peerId: member.data.peerId, groupId: chat.groupId, status: true,
          });
        }
      }
    }

    listen("join-groups", (ids) => forGroups(ids, joinChat));
    listen("join-group", (id) => inChat(id, async (room) => {
      await socket.join(room);
      socket.data.currentGroup = id;
    }));
    listen("newChat", (id) => inChat(id, (_, chat) => {
      const recipient = chat.userId1 === userId ? chat.userId2 : chat.userId1;
      io.to(userRoom(recipient)).emit("newUCChat", "New Chat Created");
    }));
    listen("message", (payload) => inChat(payload?.groupId, async (room, chat) => {
      const id = payload?.data?.id;
      if (!Number.isSafeInteger(id)) return;
      const message = await Message.findOne({ where: { id, senderUserId: userId, groupId: chat.groupId } });
      if (message) socket.to(room).emit("Received-message", message.toJSON());
    }));
    listen("sendPeerId", (payload) => {
      const { peerId, groupIds, status } = payload || {};
      if (typeof peerId !== "string" || !peerId || peerId.length > 128 || typeof status !== "boolean") return;
      socket.data.peerId = status ? peerId : null;
      return forGroups(groupIds, (room, chat) => socket.to(room).emit("receivePeerId", {
        peerId, groupId: chat.groupId, status,
      }));
    });
    listen("callData", (payload) => inChat(payload?.groupId, (room, chat) =>
      socket.to(room).emit("receiveCallData", { groupId: chat.groupId })));
    listen("deletedFromEveryOne", (id) => inChat(id, (room) => socket.to(room).emit("deleteMessage")));
    listen("ice-candidate", (payload) => inChat(payload?.groupId, (room) =>
      socket.to(room).emit("new-ice-candidate", payload.data)));
    listen("incoming-call", (data) => inChat(socket.data.currentGroup, (room) =>
      socket.to(room).emit("receive-call", data)));
    listen("accept-call", (data) => inChat(socket.data.currentGroup, (room) =>
      socket.to(room).emit("callAccepted", data)));
    socket.on("disconnecting", () => {
      if (!socket.data.peerId) return;
      for (const room of socket.rooms) {
        if (room.startsWith("chat:")) socket.to(room).emit("receivePeerId", {
          peerId: socket.data.peerId, groupId: room.slice("chat:".length), status: false,
        });
      }
    });
    socket.on("logout", () => socket.disconnect(true));
  });
};
