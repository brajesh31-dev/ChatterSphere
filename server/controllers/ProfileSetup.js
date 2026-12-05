const { open, unlink } = require("node:fs/promises");
const User = require("../models/Schema");
const { uploadFileToCloudinary } = require("./fileUpload");

const formats = new Map([
  ["jpg", { mime: "image/jpeg", signature: Buffer.from("ffd8ff", "hex") }],
  ["jpeg", { mime: "image/jpeg", signature: Buffer.from("ffd8ff", "hex") }],
  ["png", { mime: "image/png", signature: Buffer.from("89504e470d0a1a0a", "hex") }],
]);

async function validImage(file) {
  const extension = file?.name?.split(".").at(-1)?.toLowerCase();
  const format = formats.get(extension);
  if (!format || file.mimetype !== format.mime || !file.tempFilePath) return false;
  const handle = await open(file.tempFilePath);
  try {
    const header = Buffer.alloc(format.signature.length);
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
    return bytesRead === header.length && header.equals(format.signature);
  } finally {
    await handle.close();
  }
}

exports.createProfile = async (req, res) => {
  try {
    const { bio } = req.body;
    if (typeof bio !== "string" || !bio.trim() || bio.length > 255) {
      return res.status(400).json({ success: false, message: "Enter a bio of up to 255 characters" });
    }
    const file = req.files?.profilePic;
    if (!await validImage(file)) {
      return res.status(400).json({ success: false, message: "Upload a JPEG or PNG profile image" });
    }
    const userId = req.auth.userId;
    const account = await User.findByPk(userId, { attributes: { exclude: ["Password"] } });
    if (!account) return res.status(401).json({ success: false, message: "Sign in required" });

    const { secure_url: profilePic } = await uploadFileToCloudinary(
      file, process.env.CLOUDINARY_FOLDER || "ChatterSphere",
    );
    if (!profilePic) {
      return res.status(502).json({ success: false, message: "Profile image provider did not return a URL" });
    }
    await account.update({ bio, profilePic, userId, profileSetup: true });
    return res.status(201).json({ success: true, message: "Profile updated successfully", data: account });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to update profile" });
  } finally {
    for (const file of Object.values(req.files || {}).flat()) {
      if (file.tempFilePath) await unlink(file.tempFilePath).catch(() => {});
    }
  }
};
