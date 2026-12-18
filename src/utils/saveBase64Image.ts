import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { config } from "dotenv";
import cloudinary from "cloudinary";
import multer from "multer";
config();

const ALLOWED_MIMES = new Set([
  "application/pdf",
  "application/msword", // .doc
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
]);

const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx"]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const extension = file.originalname
      .slice(file.originalname.lastIndexOf("."))
      .toLowerCase();

    if (
      !ALLOWED_MIMES.has(file.mimetype) &&
      !ALLOWED_EXTENSIONS.has(extension)
    ) {
      cb(new Error("Only PDF, DOC, and DOCX files are allowed"));
      return;
    }
    cb(null, true);
  },
});

export const parseDocument = upload.fields([{ name: "document", maxCount: 1 }]);

export type ParsedFileData = {
  dataUri: string;
  originalName: string;
};

export const parseAndExtractFileData = (
  req: Request,
  res: Response,
  fieldName = "document",
): Promise<ParsedFileData | undefined> =>
  new Promise((resolve, reject) => {
    const parsedFiles = req.files as
      | Record<string, Express.Multer.File[]>
      | undefined;
    const parsedFile = parsedFiles?.[fieldName]?.[0];

    if (parsedFile?.buffer) {
      const mimeType = parsedFile.mimetype || "application/octet-stream";
      resolve({
        dataUri: `data:${mimeType};base64,${parsedFile.buffer.toString("base64")}`,
        originalName: parsedFile.originalname,
      });
      return;
    }

    parseDocument(req, res, (err) => {
      if (err)
        return reject(err instanceof Error ? err : new Error("Upload failed"));

      const files = req.files as
        | Record<string, Express.Multer.File[]>
        | undefined;
      const file = files?.[fieldName]?.[0];
      if (!file?.buffer) return resolve(undefined);

      const mimeType = file.mimetype || "application/octet-stream";
      resolve({
        dataUri: `data:${mimeType};base64,${file.buffer.toString("base64")}`,
        originalName: file.originalname,
      });
    });
  });

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/** Uploads a document data URI to Cloudinary as a raw file. */
export const uploadFile = async (
  dataUri: string,
  folder: "document",
  originalName: string,
) => {
  if (!dataUri?.startsWith("data:") || !originalName) {
    throw new Error("Invalid file data: expected a base64 data URI");
  }

  try {
    const extension = originalName.match(/\.[^.]+$/)?.[0].toLowerCase() || "";
    const baseName =
      originalName
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "") || "file";

    const result = await cloudinary.v2.uploader.upload(dataUri, {
      folder,
      overwrite: true,
      public_id: `${baseName}-${randomUUID()}${extension}`,
      resource_type: "raw", // PDF/DOCX are never "image" type in Cloudinary
    });
    return { public_id: result.public_id, secure_url: result.secure_url };
  } catch (err) {
    throw new Error(
      `Cloudinary upload failed: ${err instanceof Error ? err.message : "unknown error"}`,
    );
  }
};

/** Builds the Cloudinary URL for a previously uploaded document. */
export const getFileUrl = (publicId: string) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  return publicId && cloudName
    ? `https://res.cloudinary.com/${cloudName}/raw/upload/${publicId}`
    : null;
};
