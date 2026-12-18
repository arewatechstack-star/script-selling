import { Router } from "express";
import {
	createCollection,
	getCollections,
	getCollection,
	updateCollection,
	deleteCollection,
} from "../controllers/collection.Controller";
import { auth } from "../middleware/auth";
import { admin } from "../middleware/admin";
import {
	validateCollectionCreate,
	validateCollectionPatch,
} from "../middleware/collectionValidation";

const router = Router();

router.get("/", auth, getCollections);
router.get("/:id", getCollection);
router.post("/", auth, admin, validateCollectionCreate, createCollection);
router.patch("/:id", auth, admin, validateCollectionPatch, updateCollection);
router.delete("/:id", auth, admin, deleteCollection);

export default router;
