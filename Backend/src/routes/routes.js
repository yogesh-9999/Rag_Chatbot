import { Router } from "express";

import authRouter from "./auth.routes.js";
import askRouter from "./ask.routes.js";
import recordsRouter from "./records.routes.js";
import uploadRouter from "./upload.routes.js";
import queryHistoryRouter from "./query.routes.js";

import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

// Public Routes
router.use("/auth", authRouter);

// Protected Routes
router.use("/ask", verifyJWT, askRouter);
router.use("/records", verifyJWT, recordsRouter);
router.use("/train", verifyJWT, uploadRouter);
router.use(
  "/history",
  verifyJWT,
  queryHistoryRouter
);

export default router;