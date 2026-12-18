import type { Document } from "mongoose";
import type { JwtPayload } from "../utils/jwt";

/**
 * Auth User (JWT + extras)
 */
export interface AuthUser extends JwtPayload {
  id: string;
  name?: string;
  email?: string;
  role?: "user" | "admin";
}

/**
 * Express global request extension
 */
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/**
 * USER MODEL TYPE
 */
export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * COLLECTION MODEL TYPE
 */
export interface ICollection extends Document {
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * PROJECT MODEL TYPE
 */
export interface IProject extends Document {
  title: string;
  driveUrl?: string;
  collections: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * PROJECT REQUEST MODEL TYPE
 */
export interface IProjectRequest extends Document {
  project: string;
  email: string;
  message?: string;
  status: "pending" | "in_progress" | "resolved" | "expired";
  expectedBy?: Date;
  adminNotified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * PAYMENT MODEL TYPE
 */
export interface IPayment extends Document {
  user: string;
  email: string;
  amount: number;
  currency: string;
  reference: string;
  accessCode?: string;
  authorizationUrl?: string;
  channel?: string;
  status: FlutterwavePaymentStatus;
  metadata?: Record<string, unknown> | null;
  provider: string;
  rawResponse?: unknown;
  createdAt?: Date;
  updatedAt?: Date;
}

// ---------- Flutterwave Payment types ----------

export type FlutterwaveCurrency =
  | "NGN"
  | "USD"
  | "GHS"
  | "KES"
  | "GBP"
  | "EUR"
  | "ZAR";

export type FlutterwavePaymentStatus =
  | "pending"
  | "success"
  | "failed"
  | "abandoned";

export interface FlutterwaveInitializePaymentBody {
  tx_ref: string;
  amount: number;
  currency: FlutterwaveCurrency;
  redirect_url?: string;
  customer: {
    email: string;
    name?: string;
  };
  customizations?: {
    title?: string;
    description?: string;
    logo?: string;
  };
  meta?: Record<string, unknown>;
}

export interface FlutterwaveInitializePaymentData {
  link: string;
}

export interface FlutterwaveInitializePaymentResponse {
  status: "success" | "error";
  message: string;
  data: FlutterwaveInitializePaymentData;
}

export interface FlutterwaveVerifyPaymentData {
  id: number;
  tx_ref: string;
  amount: number;
  currency: string;
  charged_amount: number;
  status: "successful" | "failed" | "pending";
  payment_type: string;
  created_at: string;
  customer: {
    email: string;
    name: string;
    phone_number?: string;
  };
  meta?: unknown;
}

export interface FlutterwaveVerifyPaymentResponse {
  status: "success" | "error";
  message: string;
  data: FlutterwaveVerifyPaymentData;
}
