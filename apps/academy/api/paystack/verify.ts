import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== "GET") return response.status(405).json({ error: "Method not allowed" });
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return response.status(503).json({ error: "Payment provider is not configured" });
  const reference = request.query.reference;
  if (typeof reference !== "string" || !reference) {
    return response.status(400).json({ error: "Payment reference is required" });
  }

  const paystackResponse = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  const result = await paystackResponse.json();
  if (!paystackResponse.ok) return response.status(502).json({ error: result.message ?? "Unable to verify payment" });
  return response.status(200).json({
    status: result.data?.status,
    reference: result.data?.reference,
    amount: result.data?.amount ? result.data.amount / 100 : null,
    currency: result.data?.currency,
  });
}
