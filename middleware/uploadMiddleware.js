import multer from 'multer';
import { AppError } from '../utils/appError.js';


const fileFilter = (req, file, cb) => {

  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    }
    else {
        cb(new AppError("Invalid file type. Only JPEG, PNG, JPG images are allowed.", 415), false);
    }
}


const storage = multer.memoryStorage();
export const upload = multer(
    { 
        storage: storage, 
        fileFilter: fileFilter,
        limits: {
            fileSize: 5 * 1024 * 1024 // 5 MB max 
        }
    }
);


// module.exports = upload;