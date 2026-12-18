import type { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { validate } from "./validate";

// PATCH/UPDATE: All fields optional
export const userPatchSchema = Joi.object({
  name: Joi.string().min(5).max(50).optional(),
  email: Joi.string().min(5).max(255).optional().email(),
  password: Joi.string().min(5).max(255).optional(),
  role: Joi.string().valid("user", "admin").optional(),
  isActive: Joi.boolean().optional(),
});

// CREATE/POST: Required fields for creation
export const userCreateSchema = Joi.object({
  name: Joi.string().min(5).max(50).required(),
  email: Joi.string().min(5).max(255).required().email(),
  password: Joi.string().min(5).max(255).required(),
});

export const validateUserCreate = validate(userCreateSchema);
export const validateUserPatch = validate(userPatchSchema);
