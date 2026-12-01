const multer = require('multer');
const path = require('path');

const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);
const allowedImageMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const isPdf = extension === '.pdf' && file.mimetype === 'application/pdf';
    const isImage = allowedExtensions.has(extension) && allowedImageMimeTypes.has(file.mimetype);

    if (isPdf || isImage) {
        cb(null, true);
    } else {
        cb(new Error('Only JPG, JPEG, PNG, WEBP and PDF documents are allowed.'));
    }
};

module.exports = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }
});
