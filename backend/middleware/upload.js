const multer = require('multer');
const path = require('path');
const { getUuid } = require('../utils/uuid');

// Multer configuration for PDF uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: async function (req, file, cb) {
        try {
            const uuid = await getUuid();
            const extension = path.extname(file.originalname);
            req.fileUuid = uuid; // Store UUID in request for later use
            cb(null, uuid + extension);
        } catch (error) {
            cb(error);
        }
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed'), false);
    }
};

// Create and configure multer instance
const uploadMiddleware = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

module.exports = uploadMiddleware;
