const multer = require('multer');
const path = require('path');
const fs = require('fs');



const parentPath = "uploads/properties"

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const { id } = req.params;
        const dir = `${parentPath}/${id}`;
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });  
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});


const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const uploadPropertyImages = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 6 * 1024 * 1024 } // 6MB limit per file
});

module.exports = uploadPropertyImages;
