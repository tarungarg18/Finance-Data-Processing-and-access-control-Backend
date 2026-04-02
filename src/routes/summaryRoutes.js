import { Router } from "express";
import { getDashboardOverview } from "../controllers/summaryController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { ROLES } from "../utils/common.js";

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN, ROLES.ANALYST, ROLES.VIEWER));
router.get("/overview", getDashboardOverview);

export default router;
