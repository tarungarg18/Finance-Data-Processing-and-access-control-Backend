import { Router } from "express";
import {
  createUser,
  getUserById,
  listUsers,
  updateUser
} from "../controllers/userController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import {
  validateCreateUser,
  validateMongoIdParam,
  validateUpdateUser
} from "../middleware/validators.js";
import { ROLES } from "../utils/common.js";

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN));

router.post("/", validateCreateUser, createUser);
router.get("/", listUsers);
router.get("/:id", validateMongoIdParam("id"), getUserById);
router.patch("/:id", validateMongoIdParam("id"), validateUpdateUser, updateUser);

export default router;
