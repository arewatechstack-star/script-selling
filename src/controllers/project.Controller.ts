import type { Request, Response } from "express";
import Project from "../models/project.model";
import ProjectRequest from "../models/request.model";
import { parseAndExtractFileData, uploadFile } from "../utils/saveBase64Image";

const normalizeCollections = (value: unknown) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).filter(Boolean);
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];

    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item)).filter(Boolean);
      }
    } catch {
      // fallback for comma-separated strings
    }

    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const prepareProjectPayload = (req: Request) => {
  const payload = { ...req.body };

  if (payload.collections !== undefined) {
    payload.collections = normalizeCollections(payload.collections);
  }

  if (payload.driveUrl === "") {
    delete payload.driveUrl;
  }

  delete payload.document;
  delete payload.documentUrl;
  delete payload.documentPublicId;

  return payload;
};

export const createProject = async (req: Request, res: Response) => {
  try {
    const documentData = await parseAndExtractFileData(req, res, "document");
    const projectData = prepareProjectPayload(req);

    if (documentData) {
      const { secure_url, public_id } = await uploadFile(
        documentData.dataUri,
        "document",
        documentData.originalName,
      );
      projectData.driveUrl = secure_url;
      projectData.documentPublicId = public_id;
    }

    const project = new Project(projectData);
    await project.save();
    res.status(201).json({
      success: true,
      project,
      message: "Project created successfully.",
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err instanceof Error ? err.message : "Invalid data",
    });
  }
};

export const getProjects = async (req: Request, res: Response) => {
  try {
    const projects = await Project.find();
    res.json({
      success: true,
      projects,
      message: "Projects retrieved successfully",
    });
  } catch (err) {
    res.status(500).json({ success: false, error: "Server error" });
  }
};

export const getProject = async (req: Request, res: Response) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res
        .status(404)
        .json({ success: false, error: "Project not found" });
    }
    res.json({
      success: true,
      project,
      message: "Project retrieved successfully",
    });
  } catch (err) {
    res.status(500).json({ success: false, error: "Server error" });
  }
};

export const requestProject = async (req: Request, res: Response) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res
        .status(404)
        .json({ success: false, error: "Project not found" });
    }

    if (project.isAvailable) {
      return res.status(409).json({
        success: false,
        error: "This project is currently available",
      });
    }

    const now = new Date();
    const projectRequest = await ProjectRequest.create({
      project: project._id,
      email: req.body.email,
      message: req.body.message,
      expectedBy: new Date(now.getTime() + 48 * 60 * 60 * 1000),
    });

    res.status(201).json({
      success: true,
      request: projectRequest,
      message: "Project request submitted successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : "Server error",
    });
  }
};

export const updateProject = async (req: Request, res: Response) => {
  try {
    const documentData = await parseAndExtractFileData(req, res, "document");
    const updateData = prepareProjectPayload(req);

    if (documentData) {
      const { secure_url, public_id } = await uploadFile(
        documentData.dataUri,
        "document",
        documentData.originalName,
      );
      updateData.driveUrl = secure_url;
      updateData.documentPublicId = public_id;
    }

    const updated = await Project.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, error: "Project not found" });
    }
    res.json({
      success: true,
      project: updated,
      message: "Project updated successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : "Server error",
    });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, error: "Project not found" });
    }
    res.json({ success: true, message: "Project deleted successfully" });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : "Server error",
    });
  }
};
