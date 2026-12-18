import type { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { validate } from "./validate";

export const collectionCreateSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
});

export const collectionPatchSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
});

export const validateCollectionCreate = validate(collectionCreateSchema);
export const validateCollectionPatch = validate(collectionPatchSchema);
