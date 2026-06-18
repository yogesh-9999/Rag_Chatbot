import { Router } from "express";
import multer from "multer";
import { handleBulkUpload } from "../controllers/upload.controller.js";
import { handleTextUpload } from "../controllers/textUpload.controller.js";
import { handleUniversalUpload } from "../controllers/fileUpload.controller.js";

// Keep files in a memory buffer instead of writing directly to your server's disk
const upload = multer({ storage: multer.memoryStorage() });
const router = Router();

router.post("/bulk", handleBulkUpload);
router.post("/text", handleTextUpload);

// NEW: Accept optional single binary under the form-data key "file"
router.post("/file", upload.single("file"), handleUniversalUpload);

export default router