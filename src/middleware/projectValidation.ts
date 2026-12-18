import type { Request, Response, NextFunction } from "express";
import Joi from "joi";
import { validate } from "./validate";

const projectBaseSchema = Joi.object({
  title: Joi.string().min(2).max(200).optional(),
  price: Joi.number().optional(),
  driveUrl: Joi.string().uri().allow("").optional(),
  collections: Joi.alternatives()
    .try(Joi.string(), Joi.array().items(Joi.string()))
    .optional(),
  document: Joi.any().optional(),
  isAvailable: Joi.boolean().optional(),
}).unknown(true);

export const projectCreateSchema = projectBaseSchema.keys({
  title: Joi.string().min(2).max(200).required(),
});

export const projectPatchSchema = projectBaseSchema;

export const validateProjectCreate = validate(projectCreateSchema);
export const validateProjectPatch = validate(projectPatchSchema);
