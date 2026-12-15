const cloudinary = require("cloudinary").v2

require("dotenv").config();

const uploadFileToCloudinary = async (bytes, folder, quality) => {
  const options = { folder };

  if (quality) {
    options.quality = quality;
  }

  options.resource_type = "image";
  if (!Buffer.isBuffer(bytes)) throw new TypeError("Expected image bytes");
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
    stream.on("error", reject);
    stream.end(bytes);
  });
};

module.exports= { uploadFileToCloudinary };