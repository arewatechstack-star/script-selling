import { Router } from "express";
import {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  requestProject,
} from "../controllers/project.Controller";
import { auth } from "../middleware/auth";
import { admin } from "../middleware/admin";
import {
  validateProjectCreate,
  validateProjectPatch,
} from "../middleware/projectValidation";
import { parseDocument } from "../utils/saveBase64Image";
import { validateProjectRequest } from "../middleware/requestValidation";

const router = Router();

router.post("/:id/request", validateProjectRequest, requestProject);
router.get("/", getProjects);
router.get("/:id", auth, getProject);
router.post(
  "/",
  auth,
  admin,
  parseDocument,
  validateProjectCreate,
  createProject,
);
router.patch(
  "/:id",
  auth,
  admin,
  parseDocument,
  validateProjectPatch,
  updateProject,
);
router.delete("/:id", auth, admin, deleteProject);

export default router;
