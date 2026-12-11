const cloudinary = require("cloudinary").v2;

/*
|--------------------------------------------------------------------------
| Cloudinary Configuration
|--------------------------------------------------------------------------
*/

const configureCloudinary = () => {
  const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
  } = process.env;

  if (
    !CLOUDINARY_CLOUD_NAME ||
    !CLOUDINARY_API_KEY ||
    !CLOUDINARY_API_SECRET
  ) {
    throw new Error(
      "Cloudinary environment variables are not configured."
    );
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
};

/*
|--------------------------------------------------------------------------
| Upload Buffer to Cloudinary
|--------------------------------------------------------------------------
*/

const uploadBufferToCloudinary = (
  buffer,
  options = {}
) => {
  return new Promise((resolve, reject) => {
    const {
      folder = "cravecraft",
      resourceType = "image",
      publicId,
      transformation,
    } = options;

    const uploadOptions = {
      folder,
      resource_type: resourceType,
    };

    if (publicId) {
      uploadOptions.public_id = publicId;
    }

    if (transformation) {
      uploadOptions.transformation = transformation;
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result) {
          return reject(
            new Error(
              "Cloudinary upload returned no result."
            )
          );
        }

        resolve({
          publicId: result.public_id,
          url: result.secure_url,
          secureUrl: result.secure_url,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
          resourceType: result.resource_type,
        });
      }
    );

    uploadStream.end(buffer);
  });
};

/*
|--------------------------------------------------------------------------
| Upload a Single Multer File
|--------------------------------------------------------------------------
|
| Reads req.file.buffer and stores the Cloudinary result in:
|
| req.uploadedImage
|
*/

const uploadSingleToCloudinary = (options = {}) => {
  return async (req, res, next) => {
    try {
      if (!req.file) {
        return next();
      }

      configureCloudinary();

      const result = await uploadBufferToCloudinary(
        req.file.buffer,
        options
      );

      req.uploadedImage = result;

      next();
    } catch (error) {
      console.error(
        "Cloudinary single-image upload failed:",
        error.message
      );

      return res.status(500).json({
        success: false,
        message: "Image upload failed.",
      });
    }
  };
};

/*
|--------------------------------------------------------------------------
| Upload Multiple Multer Files
|--------------------------------------------------------------------------
|
| Reads req.files[] and stores results in:
|
| req.uploadedImages
|
*/

const uploadMultipleToCloudinary = (
  options = {}
) => {
  return async (req, res, next) => {
    try {
      const files = Array.isArray(req.files)
        ? req.files
        : [];

      if (files.length === 0) {
        req.uploadedImages = [];
        return next();
      }

      configureCloudinary();

      const uploadedImages = await Promise.all(
        files.map((file) =>
          uploadBufferToCloudinary(
            file.buffer,
            options
          )
        )
      );

      req.uploadedImages = uploadedImages;

      next();
    } catch (error) {
      console.error(
        "Cloudinary multiple-image upload failed:",
        error.message
      );

      return res.status(500).json({
        success: false,
        message: "Image upload failed.",
      });
    }
  };
};

/*
|--------------------------------------------------------------------------
| Upload Named Multer Fields
|--------------------------------------------------------------------------
|
| Supports:
|
| req.files = {
|   logo: [...],
|   coverImage: [...]
| }
|
| Results are stored in:
|
| req.uploadedFields
|
*/

const uploadFieldsToCloudinary = (
  options = {}
) => {
  return async (req, res, next) => {
    try {
      const fields = req.files || {};

      const fieldNames = Object.keys(fields);

      if (fieldNames.length === 0) {
        req.uploadedFields = {};
        return next();
      }

      configureCloudinary();

      const uploadedFields = {};

      for (const fieldName of fieldNames) {
        const files = Array.isArray(fields[fieldName])
          ? fields[fieldName]
          : [];

        uploadedFields[fieldName] = await Promise.all(
          files.map((file) =>
            uploadBufferToCloudinary(
              file.buffer,
              {
                ...options,
                folder:
                  options.folder ||
                  `cravecraft/${fieldName}`,
              }
            )
          )
        );
      }

      req.uploadedFields = uploadedFields;

      next();
    } catch (error) {
      console.error(
        "Cloudinary field upload failed:",
        error.message
      );

      return res.status(500).json({
        success: false,
        message: "Image upload failed.",
      });
    }
  };
};

/*
|--------------------------------------------------------------------------
| Delete Image from Cloudinary
|--------------------------------------------------------------------------
*/

const deleteFromCloudinary = async (
  publicId,
  resourceType = "image"
) => {
  if (!publicId) {
    return null;
  }

  configureCloudinary();

  return cloudinary.uploader.destroy(
    publicId,
    {
      resource_type: resourceType,
    }
  );
};

/*
|--------------------------------------------------------------------------
| Upload Result Helpers
|--------------------------------------------------------------------------
*/

const getUploadedImageUrl = (req) => {
  return req.uploadedImage?.secureUrl || null;
};

const getUploadedImageUrls = (req) => {
  return (req.uploadedImages || []).map(
    (image) => image.secureUrl
  );
};

/*
|--------------------------------------------------------------------------
| Exports
|--------------------------------------------------------------------------
*/

module.exports = {
  uploadBufferToCloudinary,
  uploadSingleToCloudinary,
  uploadMultipleToCloudinary,
  uploadFieldsToCloudinary,
  deleteFromCloudinary,
  getUploadedImageUrl,
  getUploadedImageUrls,
};