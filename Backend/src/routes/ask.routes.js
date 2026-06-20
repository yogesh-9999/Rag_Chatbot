import { Router } from "express";
import { askQuestion, askTextQuestion } from "../controllers/ask.controller.js";

const router = Router();

router.post("/", askTextQuestion);
router.post("/jsonbased", askQuestion);

export default router;