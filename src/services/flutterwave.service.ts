import type {
  FlutterwaveInitializePaymentBody,
  FlutterwaveInitializePaymentResponse,
  FlutterwaveVerifyPaymentResponse,
} from "../types/global";

const FLUTTERWAVE_BASE_URL = "https://api.flutterwave.com/v3";
const SECRET_KEY = process.env.FLUTTERWAVE_SECRET_KEY as string;

const headers = {
  Authorization: `Bearer ${SECRET_KEY}`,
  "Content-Type": "application/json",
};

type FlutterwaveApiResponse = {
  status?: string;
  message?: string;
  [key: string]: unknown;
};

async function flutterwaveRequest<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${FLUTTERWAVE_BASE_URL}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as FlutterwaveApiResponse;

  if (!res.ok || data.status === "error") {
    throw new Error(data.message || "Flutterwave request failed");
  }

  return data as T;
}

async function flutterwaveGet<T>(path: string): Promise<T> {
  const res = await fetch(`${FLUTTERWAVE_BASE_URL}${path}`, {
    method: "GET",
    headers,
  });

  const data = (await res.json()) as FlutterwaveApiResponse;

  if (!res.ok || data.status === "error") {
    throw new Error(data.message || "Flutterwave request failed");
  }

  return data as T;
}

export const initializePayment = (payload: FlutterwaveInitializePaymentBody) =>
  flutterwaveRequest<FlutterwaveInitializePaymentResponse>("/payments", payload);

export const verifyPayment = (reference: string) =>
  flutterwaveGet<FlutterwaveVerifyPaymentResponse>(
    `/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`,
  );
