import { Router } from "express";

import {
  signup,
  login,
  logout,
  refreshAccessToken,
} from "../controllers/auth.controller.js";

import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/signup", signup);

router.post("/login", login);

router.post("/refresh-token", refreshAccessToken);

router.post("/logout", verifyJWT, logout);

export default router;