const multer = require('multer');
const path = require('path');
const fs = require('fs');

const parentPath = "uploads/properties"

// Allowed KYC field names (matched from route definition)
const ALLOWED_FIELD_NAMES = ['motherDocument', 'saleDeed', 'encumbranceCertificate', 'tslr', 'patta', 'layoutMap'];

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const { id } = req.params
        const finalPath = `${parentPath}/${id}`
        if (!fs.existsSync(finalPath)) {
            fs.mkdirSync(finalPath, { recursive: true });
        }
        cb(null, finalPath);
    },

    filename: (req, file, cb) => {
        const docType = file.fieldname;
        const ext = path.extname(file.originalname).toLowerCase();
        const newFilename = docType + ext;
        const id = req.params.id;
        const finalPath = path.join(parentPath, id);

        try {
            if (fs.existsSync(finalPath)) {
                const existingFiles = fs.readdirSync(finalPath);
                existingFiles.forEach(existingFile => {
                    const existingName = path.parse(existingFile).name;
                    if (existingName === docType) {
                        const oldFilePath = path.join(finalPath, existingFile);
                        fs.unlinkSync(oldFilePath);
                        console.log(` Replaced old KYC file in ${id}: ${existingFile} → ${newFilename}`);
                    }
                });
            }
        } catch (err) {
            console.error('Warning: Could not check/delete old KYC file:', err.message);
        }

        cb(null, newFilename);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|pdf/;
    const ext = path.extname(file.originalname).toLowerCase();
    const isValidExt = allowedTypes.test(ext);
    const isValidMime = allowedTypes.test(file.mimetype) || file.mimetype === 'application/pdf';

    if (isValidExt && isValidMime) {
        cb(null, true);
    } else {
        cb(new Error('Only JPG, JPEG, PNG, WEBP and PDF documents are allowed.'));
    }
};

const documentsMulter = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB per file
});

module.exports = documentsMulter;
