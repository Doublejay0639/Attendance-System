import { Router } from "express";
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { scanQrSchema } from "../schemas/attendanceSchema.js";
import { scanQr, verifyAttendanceFace, viewRecords } from "../controllers/attendanceController.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = Router();

router.post('/scan', 
    protect, 
    authorize('student'), 
    validate(scanQrSchema), 
    scanQr
);

router.post('/:attendanceId/verify',
    protect,
    authorize('student'),
    upload.single("image"),
    verifyAttendanceFace
)

router.get('/:sessionId/records',
    protect,
    authorize('lecturer'),
    viewRecords
)


export default router;