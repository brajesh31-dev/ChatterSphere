const User = require("../models/Schema");
const { uploadFileToCloudinary } = require("./fileUpload");

const formats = new Map([
  ["jpg", { mime: "image/jpeg", signature: Buffer.from("ffd8ff", "hex") }],
  ["jpeg", { mime: "image/jpeg", signature: Buffer.from("ffd8ff", "hex") }],
  ["png", { mime: "image/png", signature: Buffer.from("89504e470d0a1a0a", "hex") }],
]);

function validImage(file) {
  const extension = file?.name?.split(".").at(-1)?.toLowerCase();
  const format = formats.get(extension);
  if (!format || file.mimetype !== format.mime || file.truncated || !Buffer.isBuffer(file.data)) return false;
  if (file.data.length > 5 * 1024 * 1024) return false;
  return file.data.subarray(0, format.signature.length).equals(format.signature);
}

exports.validImage = validImage;

exports.createProfile = async (req, res) => {
  try {
    const { bio } = req.body;
    if (typeof bio !== "string" || !bio.trim() || bio.length > 255) {
      return res.status(400).json({ success: false, message: "Enter a bio of up to 255 characters" });
    }
    const file = req.files?.profilePic;
    if (!validImage(file)) {
      return res.status(400).json({ success: false, message: "Upload a JPEG or PNG profile image" });
    }
    const userId = req.auth.userId;
    const account = await User.findByPk(userId, { attributes: { exclude: ["Password"] } });
    if (!account) return res.status(401).json({ success: false, message: "Sign in required" });

    const { secure_url: profilePic } = await uploadFileToCloudinary(
      file.data, process.env.CLOUDINARY_FOLDER || "ChatterSphere",
    );
    if (!profilePic) {
      return res.status(502).json({ success: false, message: "Profile image provider did not return a URL" });
    }
    await account.update({ bio, profilePic, userId, profileSetup: true });
    return res.status(201).json({ success: true, message: "Profile updated successfully", data: account });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to update profile" });
  }
};
