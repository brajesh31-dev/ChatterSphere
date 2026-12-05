const { Op } = require("sequelize"); const { randomUUID } = require("node:crypto");
const User = require("../models/Schema");
const SingleChat = require("../models/SingleChatSchema");
const Message = require("../models/MessagesSchema");

const participants = (userId) => ({ [Op.or]: [{ userId1: userId }, { userId2: userId }] });
const validGroupId = (id) => typeof id === "string" && id.length > 0 && id.length <= 255;

async function findChat(groupId, userId) {
  if (!validGroupId(groupId)) return null;
  const chats = await SingleChat.findAll({ where: { groupId }, limit: 2 });
  const [chat] = chats;
  if (chats.length !== 1 || (chat.userId1 !== userId && chat.userId2 !== userId)) return null;
  return chat;
}

function fail(res, status, message) {
  return res.status(status).json({ success: false, message });
}

exports.findChat = findChat;
exports.SingleChat = async (req, res) => {
  try {
    const { Email } = req.body; const groupId = randomUUID();
    const userId = req.auth.userId;
    if (!validGroupId(groupId) || typeof Email !== "string") return fail(res, 400, "Invalid chat details");
    const [sender, recipient] = await Promise.all([
      User.findByPk(userId),
      User.findOne({ where: { Email, profileSetup: true } }),
    ]);
    if (!sender?.profileSetup || !recipient || recipient.id === userId) {
      return fail(res, 400, "Chat requires two distinct users with completed profiles");
    }
    const existing = await SingleChat.findOne({ where: { groupId } });
    if (existing || await Message.findOne({ where: { groupId }, attributes: ["id"] })) {
      return fail(res, 409, "Conversation ID already exists");
    }
    const data = await SingleChat.create({ groupId, userId1: userId, userId2: recipient.id });
    return res.json({ success: true, data });
  } catch {
    return fail(res, 500, "Could not create chat");
  }
};

exports.getGroupinfo = async (req, res) => {
  try {
    const userId = req.auth.userId;
    const chats = await SingleChat.findAll({
      where: participants(userId),
      order: [["updatedAt", "DESC"]],
    });
    const data = await Promise.all(chats.map(async (chat) => {
      const otherId = chat.userId1 === userId ? chat.userId2 : chat.userId1;
      const user = await User.findByPk(otherId, { attributes: ["Firstname", "Lastname", "profilePic"] });
      if (!user) return null;
      return {
        userId: otherId,
        groupDP: user.profilePic,
        groupName: [user.Firstname, user.Lastname].join(" "),
        groupId: chat.groupId,
      };
    }));
    return res.json({ success: true, data: data.filter(Boolean) });
  } catch {
    return fail(res, 500, "Could not load chats");
  }
};

exports.createMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const senderUserId = req.auth.userId;
    if (typeof message?.content !== "string" || !message.content.trim() || message.content.length > 255) {
      return fail(res, 400, "Message must contain 1 to 255 characters");
    }
    const chat = await findChat(message.groupId, senderUserId);
    if (!chat) return fail(res, 404, "Conversation unavailable");
    const { id, reciverUserId, groupId, content } = await Message.create({
      senderUserId,
      reciverUserId: chat.userId1 === senderUserId ? chat.userId2 : chat.userId1,
      groupId: chat.groupId,
      content: message.content,
    });
    return res.json({ success: true, message: "Message created successfully", messageData: {
      id, senderUserId, reciverUserId, groupId, content,
    } });
  } catch {
    return fail(res, 500, "Could not save message");
  }
};

exports.getPrevPrivateChat = async (req, res) => {
  try {
    const userId = req.auth.userId;
    const chat = await findChat(req.body.groupId, userId);
    if (!chat) return fail(res, 404, "Conversation unavailable");
    const data = await Message.findAll({
      where: {
        groupId: chat.groupId,
        [Op.and]: [
          { [Op.or]: [{ senderUserId: userId }, { reciverUserId: userId }] },
          { [Op.or]: [{ deleteFromUserId: null }, { deleteFromUserId: { [Op.ne]: userId } }] },
        ],
      },
      order: [["createdAt", "ASC"], ["id", "ASC"]],
    });
    return res.json({ success: true, data });
  } catch {
    return fail(res, 500, "Could not load messages");
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const { messageId, deleteFromEveryOne } = req.body;
    const userId = req.auth.userId;
    if (!Number.isSafeInteger(messageId) || messageId < 1) return fail(res, 400, "Invalid message ID");
    const deleted = await Message.sequelize.transaction(async (transaction) => {
      const message = await Message.findByPk(messageId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!message || !await findChat(message.groupId, userId)) return false;
      if (message.senderUserId !== userId && message.reciverUserId !== userId) return false;
      if (deleteFromEveryOne === true && message.senderUserId !== userId) return false;

      if (deleteFromEveryOne === true || (message.deleteFromUserId != null && message.deleteFromUserId !== userId)) {
        await message.destroy({ transaction });
      } else {
        await message.update({ deleteFromUserId: userId }, { transaction });
      }
      return true;
    });
    if (!deleted) return fail(res, 404, "Message unavailable");
    return res.json({ success: true, message: "Message deleted successfully" });
  } catch {
    return fail(res, 500, "Could not delete message");
  }
};
