import { Router } from "express";

import {
  getHistory,
  deleteHistory,
} from "../controllers/queryHistory.controller.js";

const router = Router();

router.get("/", getHistory);

router.delete(
  "/:historyId",
  deleteHistory
);

export default router;