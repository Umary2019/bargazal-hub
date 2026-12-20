import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createAcademyAdminClient, getPaystackSecret } from "../../src/server/paystack-admin";

export const config = { api: { bodyParser: false } };

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== "POST") return response.status(405).send("Method not allowed");

  try {
    const secret = getPaystackSecret();
    const chunks: Buffer[] = [];
    for await (const chunk of request) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const rawBody = Buffer.concat(chunks).toString("utf8");
    if (!rawBody) return response.status(400).send("Missing event body");
    const signature = request.headers["x-paystack-signature"];
    if (typeof signature !== "string") return response.status(401).send("Missing signature");

    const expected = createHmac("sha512", secret).update(rawBody).digest();
    const received = Buffer.from(signature, "hex");
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
      return response.status(401).send("Invalid signature");
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      data?: {
        reference?: string;
        status?: string;
        amount?: number;
        currency?: string;
        channel?: string;
        paid_at?: string;
        metadata?: { academy_application_id?: string };
      };
    };
    if (event.event !== "charge.success" || event.data?.status !== "success") {
      return response.status(200).send("Ignored");
    }

    const transaction = event.data;
    if (!transaction.reference || !Number.isSafeInteger(transaction.amount) ||
        transaction.currency?.toUpperCase() !== "NGN") {
      return response.status(400).send("Invalid transaction");
    }

    const supabase = createAcademyAdminClient();
    const { data: payment, error: paymentError } = await supabase
      .from("academy_payments")
      .select("application_id, amount_minor, currency")
      .eq("reference", transaction.reference)
      .maybeSingle();
    if (paymentError) throw paymentError;
    if (!payment) return response.status(404).send("Payment reference not found");
    if (transaction.metadata?.academy_application_id !== payment.application_id ||
        transaction.amount !== payment.amount_minor ||
        transaction.currency.toUpperCase() !== payment.currency) {
      return response.status(400).send("Transaction does not match the application");
    }

    const { error: settlementError } = await supabase.rpc("academy_settle_payment", {
      _reference: transaction.reference,
      _amount_minor: transaction.amount,
      _channel: transaction.channel ?? "online",
      _paid_at: transaction.paid_at ?? new Date().toISOString(),
    });
    if (settlementError) throw settlementError;

    return response.status(200).send("OK");
  } catch (error) {
    console.error("Academy Paystack webhook failed", error);
    return response.status(500).send("Payment settlement failed");
  }
}
