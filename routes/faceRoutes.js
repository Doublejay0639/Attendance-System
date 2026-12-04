import { Router } from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { enrollFace } from "../controllers/faceController.js";
import { upload } from "../middleware/uploadMiddleware.js";

// enrollFace,

const router = Router();

router.post('/enroll',
    protect,
    authorize('student'),
    upload.single("image"),
    enrollFace
);


export default router;