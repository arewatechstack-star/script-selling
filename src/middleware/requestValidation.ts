import Joi from "joi";
import { validate } from "./validate";

const projectRequestSchema = Joi.object({
  email: Joi.string().email().required(),
  message: Joi.string().trim().max(1000).optional(),
});

export const validateProjectRequest = validate(projectRequestSchema);
