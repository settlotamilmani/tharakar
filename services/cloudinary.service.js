const cloudinary = require('cloudinary').v2;
const path = require('path');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadBuffer = (file, options) => new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
        if (error) return reject(error);
        resolve(result);
    });
    stream.end(file.buffer);
});

const uploadPropertyImage = (file, propertyId) => uploadBuffer(file, {
    folder: 'dharakar/properties/' + propertyId + '/images',
    resource_type: 'image',
    use_filename: true,
    unique_filename: true
});

const uploadPropertyDocument = (file, propertyId, fieldName) => {
    const isPdf = path.extname(file.originalname).toLowerCase() === '.pdf';
    return uploadBuffer(file, {
        folder: 'dharakar/properties/' + propertyId + '/documents',
        public_id: isPdf ? fieldName + '.pdf' : fieldName,
        resource_type: isPdf ? 'raw' : 'image',
        overwrite: true
    });
};

module.exports = { uploadPropertyImage, uploadPropertyDocument };
