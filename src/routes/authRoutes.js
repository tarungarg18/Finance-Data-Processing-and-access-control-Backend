import { Router } from "express";
import { bootstrapAdmin, login, validateToken } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import {
  validateBootstrapAdmin,
  validateLogin
} from "../middleware/validators.js";

const router = Router();

router.post("/bootstrap-admin", validateBootstrapAdmin, bootstrapAdmin);
router.post("/login", validateLogin, login);
router.get("/validate-token", authenticate, validateToken);

export default router;
