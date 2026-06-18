import { Router } from "express";
import { getRecords, updateRecord, deleteRecord } from "../controllers/records.controller.js";

const router = Router();

router.get("/", getRecords);
router.put("/:policyNumber", updateRecord);
router.delete("/:policyNumber", deleteRecord);

export default router;