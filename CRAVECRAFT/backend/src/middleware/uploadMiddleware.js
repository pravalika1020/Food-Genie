const multer = require("multer");
const path = require("path");

/*
|--------------------------------------------------------------------------
| Configuration
|--------------------------------------------------------------------------
*/

const MAX_FILE_SIZE_MB = Number(
  process.env.MAX_FILE_SIZE_MB || 5
);

const MAX_FILE_SIZE_BYTES =
  MAX_FILE_SIZE_MB * 1024 * 1024;

/*
|--------------------------------------------------------------------------
| Allowed Image Types
|--------------------------------------------------------------------------
*/

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
]);

/*
|--------------------------------------------------------------------------
| Memory Storage
|--------------------------------------------------------------------------
|
| Files are kept in memory so they can be uploaded directly to
| Cloudinary or another storage service.
|
*/

const storage = multer.memoryStorage();

/*
|--------------------------------------------------------------------------
| Image File Filter
|--------------------------------------------------------------------------
*/

const imageFileFilter = (req, file, callback) => {
  const extension = path
    .extname(file.originalname)
    .toLowerCase();

  const mimeType = file.mimetype.toLowerCase();

  const isValidMimeType =
    ALLOWED_IMAGE_MIME_TYPES.has(mimeType);

  const isValidExtension =
    ALLOWED_IMAGE_EXTENSIONS.has(extension);

  if (!isValidMimeType || !isValidExtension) {
    return callback(
      new multer.MulterError("LIMIT_UNEXPECTED_FILE"),
      false
    );
  }

  callback(null, true);
};

/*
|--------------------------------------------------------------------------
| Base Image Upload Configuration
|--------------------------------------------------------------------------
*/

const imageUpload = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 10,
  },
});

/*
|--------------------------------------------------------------------------
| Single Image Upload
|--------------------------------------------------------------------------
|
| Example:
| router.post("/profile/image", protect, uploadSingle("image"), ...)
|
*/

const uploadSingle = (fieldName = "image") => {
  return (req, res, next) => {
    imageUpload.single(fieldName)(req, res, (error) => {
      if (error) {
        return handleUploadError(error, req, res, next);
      }

      next();
    });
  };
};

/*
|--------------------------------------------------------------------------
| Multiple Images Upload
|--------------------------------------------------------------------------
|
| Example:
| router.post(
|   "/foods",
|   uploadMultiple("images", 5),
|   createFood
| );
|
*/

const uploadMultiple = (
  fieldName = "images",
  maxCount = 5
) => {
  return (req, res, next) => {
    imageUpload.array(fieldName, maxCount)(
      req,
      res,
      (error) => {
        if (error) {
          return handleUploadError(
            error,
            req,
            res,
            next
          );
        }

        next();
      }
    );
  };
};

/*
|--------------------------------------------------------------------------
| Multiple Named Fields
|--------------------------------------------------------------------------
|
| Useful when an endpoint accepts different image fields:
|
| logo
| coverImage
| profileImage
|
*/

const uploadFields = (fields) => {
  return (req, res, next) => {
    imageUpload.fields(fields)(
      req,
      res,
      (error) => {
        if (error) {
          return handleUploadError(
            error,
            req,
            res,
            next
          );
        }

        next();
      }
    );
  };
};

/*
|--------------------------------------------------------------------------
| Upload Error Handler
|--------------------------------------------------------------------------
*/

const handleUploadError = (
  error,
  req,
  res,
  next
) => {
  if (error instanceof multer.MulterError) {
    switch (error.code) {
      case "LIMIT_FILE_SIZE":
        return res.status(400).json({
          success: false,
          message: `Image size must not exceed ${MAX_FILE_SIZE_MB} MB.`,
        });

      case "LIMIT_FILE_COUNT":
        return res.status(400).json({
          success: false,
          message: "Too many files uploaded.",
        });

      case "LIMIT_UNEXPECTED_FILE":
        return res.status(400).json({
          success: false,
          message:
            "Invalid image file. Only JPG, JPEG, PNG and WEBP images are allowed.",
        });

      case "LIMIT_PART_COUNT":
        return res.status(400).json({
          success: false,
          message: "Too many multipart form parts.",
        });

      default:
        return res.status(400).json({
          success: false,
          message: "File upload failed.",
        });
    }
  }

  next(error);
};

/*
|--------------------------------------------------------------------------
| Validate Uploaded Image
|--------------------------------------------------------------------------
|
| Additional safety check after Multer has accepted the file.
|
*/

const validateUploadedImage = (req, res, next) => {
  const files = [];

  if (req.file) {
    files.push(req.file);
  }

  if (Array.isArray(req.files)) {
    files.push(...req.files);
  }

  if (req.files && !Array.isArray(req.files)) {
    Object.values(req.files).forEach((fieldFiles) => {
      if (Array.isArray(fieldFiles)) {
        files.push(...fieldFiles);
      }
    });
  }

  for (const file of files) {
    if (!file || !file.mimetype) {
      return res.status(400).json({
        success: false,
        message: "Invalid uploaded file.",
      });
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: "Only JPG, JPEG, PNG and WEBP images are allowed.",
      });
    }

    if (!file.buffer || file.buffer.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Uploaded image is empty.",
      });
    }
  }

  next();
};

/*
|--------------------------------------------------------------------------
| Export
|--------------------------------------------------------------------------
*/

module.exports = {
  uploadSingle,
  uploadMultiple,
  uploadFields,
  validateUploadedImage,
  imageUpload,
  imageFileFilter,
  MAX_FILE_SIZE_MB,
  MAX_FILE_SIZE_BYTES,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_IMAGE_EXTENSIONS,
};