import { Router } from "express";
import {
  createRecord,
  deleteRecord,
  getRecordById,
  listRecords,
  updateRecord
} from "../controllers/recordController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import {
  validateCreateRecord,
  validateMongoIdParam,
  validateUpdateRecord
} from "../middleware/validators.js";
import { ROLES } from "../utils/common.js";

const router = Router();

router.use(authenticate);

router.get("/", authorize(ROLES.ADMIN, ROLES.ANALYST), listRecords);
router.get(
  "/:id",
  authorize(ROLES.ADMIN, ROLES.ANALYST),
  validateMongoIdParam("id"),
  getRecordById
);

router.post("/", authorize(ROLES.ADMIN), validateCreateRecord, createRecord);
router.patch(
  "/:id",
  authorize(ROLES.ADMIN),
  validateMongoIdParam("id"),
  validateUpdateRecord,
  updateRecord
);
router.delete("/:id", authorize(ROLES.ADMIN), validateMongoIdParam("id"), deleteRecord);

export default router;
