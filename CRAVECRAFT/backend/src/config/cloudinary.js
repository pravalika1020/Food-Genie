const { v2: cloudinary } = require("cloudinary");
const environment = require("./environment");

/*
|--------------------------------------------------------------------------
| CraveCraft Cloudinary Configuration
|--------------------------------------------------------------------------
| Cloudinary is used for storing and managing images such as:
| - Restaurant logos
| - Restaurant cover images
| - Food images
| - User profile pictures
| - Offer banners
| - Other application media
|--------------------------------------------------------------------------
*/

const cloudinaryConfig = {
  cloudName: environment.cloudinaryCloudName || null,
  apiKey: environment.cloudinaryApiKey || null,
  apiSecret: environment.cloudinaryApiSecret || null,

  enabled: Boolean(
    environment.cloudinaryCloudName &&
      environment.cloudinaryApiKey &&
      environment.cloudinaryApiSecret
  ),
};

/*
|--------------------------------------------------------------------------
| Configure Cloudinary
|--------------------------------------------------------------------------
*/

if (cloudinaryConfig.enabled) {
  cloudinary.config({
    cloud_name: cloudinaryConfig.cloudName,
    api_key: cloudinaryConfig.apiKey,
    api_secret: cloudinaryConfig.apiSecret,
    secure: true,
  });

  console.log("Cloudinary image service initialized.");
} else {
  console.warn(
    "Cloudinary is disabled because its credentials are not configured."
  );
}

/*
|--------------------------------------------------------------------------
| Validate Cloudinary Configuration
|--------------------------------------------------------------------------
*/

const validateCloudinaryConfig = () => {
  if (!cloudinaryConfig.enabled) {
    return;
  }

  if (!cloudinaryConfig.cloudName) {
    throw new Error(
      "CLOUDINARY_CLOUD_NAME is required when Cloudinary is enabled."
    );
  }

  if (!cloudinaryConfig.apiKey) {
    throw new Error(
      "CLOUDINARY_API_KEY is required when Cloudinary is enabled."
    );
  }

  if (!cloudinaryConfig.apiSecret) {
    throw new Error(
      "CLOUDINARY_API_SECRET is required when Cloudinary is enabled."
    );
  }
};

validateCloudinaryConfig();

/*
|--------------------------------------------------------------------------
| Upload Image
|--------------------------------------------------------------------------
*/

const uploadImage = async (
  filePath,
  options = {}
) => {
  if (!cloudinaryConfig.enabled) {
    throw new Error(
      "Cloudinary is not configured."
    );
  }

  if (!filePath) {
    throw new Error(
      "A file path is required for image upload."
    );
  }

  const defaultOptions = {
    folder: "cravecraft",
    resource_type: "image",
  };

  const uploadOptions = {
    ...defaultOptions,
    ...options,
  };

  return cloudinary.uploader.upload(
    filePath,
    uploadOptions
  );
};

/*
|--------------------------------------------------------------------------
| Delete Image
|--------------------------------------------------------------------------
*/

const deleteImage = async (
  publicId,
  resourceType = "image"
) => {
  if (!cloudinaryConfig.enabled) {
    throw new Error(
      "Cloudinary is not configured."
    );
  }

  if (!publicId) {
    throw new Error(
      "Cloudinary public ID is required."
    );
  }

  return cloudinary.uploader.destroy(
    publicId,
    {
      resource_type: resourceType,
    }
  );
};

/*
|--------------------------------------------------------------------------
| Generate Optimized Image URL
|--------------------------------------------------------------------------
*/

const getImageUrl = (
  publicId,
  transformations = {}
) => {
  if (!cloudinaryConfig.enabled) {
    return null;
  }

  if (!publicId) {
    return null;
  }

  return cloudinary.url(publicId, {
    secure: true,
    ...transformations,
  });
};

/*
|--------------------------------------------------------------------------
| Export
|--------------------------------------------------------------------------
*/

module.exports = {
  cloudinary,
  cloudinaryConfig,
  uploadImage,
  deleteImage,
  getImageUrl,
};