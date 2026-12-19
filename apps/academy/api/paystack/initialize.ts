import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== "POST") return response.status(405).json({ error: "Method not allowed" });
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return response.status(503).json({ error: "Payment provider is not configured" });

  const body = request.body as { email?: string; amount?: number; reference?: string };
  if (!body?.email || !body.amount || body.amount <= 0) {
    return response.status(400).json({ error: "Email and a positive amount are required" });
  }

  const callbackUrl = `${process.env.ACADEMY_PUBLIC_URL ?? "https://academy.bargazalandsonstechs.me"}/payment/callback`;
  const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: body.email,
      amount: Math.round(body.amount * 100),
      reference: body.reference,
      currency: "NGN",
      callback_url: callbackUrl,
    }),
  });
  const result = await paystackResponse.json();
  if (!paystackResponse.ok) return response.status(502).json({ error: result.message ?? "Unable to initialize payment" });
  return response.status(200).json(result.data);
}
