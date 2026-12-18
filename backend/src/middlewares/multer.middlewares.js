import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
    destination: function(req,file,cb){
        cb(null,"./public/problems")
    },
    filename: function(req,file,cb){
        const safe = path.basename(file.originalname).replace(/[^a-z0-9]/gi, '_');
        cb(null, Date.now() + '_' + safe);
    },
});

export const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});
