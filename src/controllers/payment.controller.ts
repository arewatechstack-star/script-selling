import type { Request, Response } from "express";
import crypto from "crypto";
import { Payment } from "../models/payment.model";
import {
  initializePayment,
  verifyPayment,
} from "../services/flutterwave.service";

function generateReference() {
  return `script_selling_${crypto.randomBytes(12).toString("hex")}`;
}

export const initiatePayment = async (req: Request, res: Response) => {
  try {
    const { amount, email, name, currency, redirect_url, callback_url, metadata } =
      req.body;

    if (!amount || !email) {
      return res
        .status(400)
        .json({ success: false, error: "amount and email are required" });
    }

    const reference = generateReference();

    const result = await initializePayment({
      tx_ref: reference,
      amount: Number(amount),
      currency: currency || "NGN",
      redirect_url: redirect_url || callback_url,
      customer: {
        email,
        name,
      },
      customizations: {
        title: "Script Selling Payment",
        description: "Payment for Script Selling",
      },
      meta: metadata,
    });

    const payment = await Payment.create({
      user: req.user?.id,
      email,
      amount,
      currency: currency || "NGN",
      reference,
      authorizationUrl: result.data.link,
      status: "pending",
      metadata,
      rawResponse: result.data,
    });

    res.status(201).json({
      success: true,
      payment,
      authorizationUrl: result.data.link,
      message: "Payment initialized",
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error:
        err instanceof Error ? err.message : "Payment initialization failed",
    });
  }
};

export const verifyPaymentStatus = async (req: Request, res: Response) => {
  try {
    const referenceRaw = req.params.reference;
    const reference = Array.isArray(referenceRaw)
      ? referenceRaw[0]
      : referenceRaw;

    if (!reference) {
      return res
        .status(400)
        .json({ success: false, error: "Missing reference parameter" });
    }

    const result = await verifyPayment(reference);
    const { customer, ...paymentData } = result.data;
    const customerData = { ...customer };
    delete customerData.phone_number;
    const flutterwaveData = { ...paymentData, customer: customerData };

    const flutterwaveStatus =
      result.data.status === "successful"
        ? "success"
        : result.data.status === "failed"
          ? "failed"
          : "pending";

    const payment = await Payment.findOneAndUpdate(
      { reference },
      {
        status: flutterwaveStatus,
        channel: result.data.payment_type,
        rawResponse: flutterwaveData,
      },
      { new: true },
    );

    if (!payment) {
      return res
        .status(404)
        .json({ success: false, error: "Payment not found" });
    }

    res.json({
      success: true,
      payment,
      flutterwaveData,
      message: "Payment verified",
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err instanceof Error ? err.message : "Verify failed",
    });
  }
};

export const getPayments = async (req: Request, res: Response) => {
  try {
    const payments = await Payment.find({ user: req.user?.id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, payments });
  } catch (err) {
    res.status(500).json({ success: false, error: "Server error" });
  }
};
