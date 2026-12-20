import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createAcademyAdminClient, getPaystackSecret } from "../../src/server/paystack-admin";

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== "GET") return response.status(405).json({ error: "Method not allowed" });
  const reference = request.query.reference;
  if (typeof reference !== "string" || !reference) {
    return response.status(400).json({ error: "Payment reference is required" });
  }

  try {
    const secret = getPaystackSecret();
    const supabase = createAcademyAdminClient();
    const { data: payment, error: paymentError } = await supabase
      .from("academy_payments")
      .select("id, application_id, amount_minor, currency, status")
      .eq("reference", reference)
      .maybeSingle();
    if (paymentError) throw paymentError;
    if (!payment) return response.status(404).json({ error: "Payment reference not found" });
    if (payment.status === "paid") {
      return response.status(200).json({ status: "success", reference, amount_minor: payment.amount_minor, currency: payment.currency });
    }

    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${secret}` } },
    );
    const result = await paystackResponse.json() as {
      status?: boolean;
      message?: string;
      data?: {
        status?: string;
        reference?: string;
        amount?: number;
        currency?: string;
        paid_at?: string;
        channel?: string;
        metadata?: { academy_application_id?: string };
      };
    };
    if (!paystackResponse.ok || !result.status || !result.data) {
      return response.status(502).json({ error: result.message ?? "Unable to verify payment" });
    }

    const transaction = result.data;
    if (transaction.reference !== reference ||
        transaction.metadata?.academy_application_id !== payment.application_id) {
      return response.status(400).json({ error: "Verified transaction does not match this application" });
    }

    if (transaction.status !== "success") {
      if (transaction.status === "failed") {
        const { error: failedError } = await supabase
          .from("academy_payments")
          .update({ status: "failed" })
          .eq("id", payment.id)
          .neq("status", "paid");
        if (failedError) throw failedError;
      }
      return response.status(200).json({ status: transaction.status ?? "pending", reference });
    }

    const amountMinor = transaction.amount;
    const currency = (transaction.currency ?? "").toUpperCase();
    if (amountMinor !== payment.amount_minor || currency !== payment.currency) {
      return response.status(400).json({ error: "Verified payment amount or currency does not match the application fee" });
    }

    const { data: settled, error: settlementError } = await supabase.rpc("academy_settle_payment", {
      _reference: reference,
      _amount_minor: amountMinor,
      _channel: transaction.channel ?? "online",
      _paid_at: transaction.paid_at ?? new Date().toISOString(),
    });
    if (settlementError) throw settlementError;
    if (!settled?.ok) throw new Error("Payment settlement was not confirmed");

    return response.status(200).json({
      status: "success",
      reference,
      amount_minor: amountMinor,
      currency,
      already_paid: settled.already_paid,
    });
  } catch (error) {
    console.error("Academy payment verification failed", error);
    const message = error instanceof Error ? error.message : "Unable to verify payment";
    const status = message.includes("not configured") ? 503 : 500;
    return response.status(status).json({
      error: status === 503 ? message : "Unable to verify payment. Please retry or contact support.",
    });
  }
}
