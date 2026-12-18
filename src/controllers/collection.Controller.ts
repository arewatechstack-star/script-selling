import type { Request, Response } from "express";
import { Collection } from "../models/collection.model";

export const createCollection = async (req: Request, res: Response) => {
	try {
		const collection = new Collection({ name: req.body.name });
		await collection.save();
		res.status(201).json({ success: true, collection, message: "Collection created successfully." });
	} catch (err) {
		res.status(400).json({ success: false, error: err instanceof Error ? err.message : "Invalid data" });
	}
};

export const getCollections = async (req: Request, res: Response) => {
	try {
		const collections = await Collection.find();
		res.json({ success: true, collections, message: "Collections retrieved successfully" });
	} catch (err) {
		res.status(500).json({ success: false, error: "Server error" });
	}
};

export const getCollection = async (req: Request, res: Response) => {
	try {
		const collection = await Collection.findById(req.params.id);
		if (!collection) {
			return res.status(404).json({ success: false, error: "Collection not found" });
		}
		res.json({ success: true, collection, message: "Collection retrieved successfully" });
	} catch (err) {
		res.status(500).json({ success: false, error: "Server error" });
	}
};

export const updateCollection = async (req: Request, res: Response) => {
	try {
		const updated = await Collection.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
		if (!updated) {
			return res.status(404).json({ success: false, error: "Collection not found" });
		}
		res.json({ success: true, collection: updated, message: "Collection updated successfully" });
	} catch (err) {
		res.status(500).json({ success: false, error: "Server error" });
	}
};

export const deleteCollection = async (req: Request, res: Response) => {
	try {
		const deleted = await Collection.findByIdAndDelete(req.params.id);
		if (!deleted) {
			return res.status(404).json({ success: false, error: "Collection not found" });
		}
		res.json({ success: true, message: "Collection deleted successfully" });
	} catch (err) {
		res.status(500).json({ success: false, error: err instanceof Error ? err.message : "Server error" });
	}
};
