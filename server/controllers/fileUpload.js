const cloudinary = require("cloudinary").v2

require("dotenv").config();

const uploadFileToCloudinary = async (file, folder, quality) => {
  const options = { folder };

  if (quality) {
    options.quality = quality;
  }

  options.resource_type = "image";
  return await cloudinary.uploader.upload(file.tempFilePath, options);
};

module.exports= { uploadFileToCloudinary };