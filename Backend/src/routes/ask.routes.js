import { Router } from "express";
import { askQuestion, askTextQuestion } from "../controllers/ask.controller.js";

const router = Router();
router.post("/", askQuestion);
router.post("/text", askTextQuestion);

export default router;