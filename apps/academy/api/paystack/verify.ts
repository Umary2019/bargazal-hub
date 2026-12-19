export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "GET") return Response.json({ error: "Method not allowed" }, { status: 405 });
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return Response.json({ error: "Payment provider is not configured" }, { status: 503 });
  const reference = new URL(request.url).searchParams.get("reference");
  if (!reference) return Response.json({ error: "Payment reference is required" }, { status: 400 });

  const paystackResponse = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  const result = await paystackResponse.json();
  if (!paystackResponse.ok) return Response.json({ error: result.message ?? "Unable to verify payment" }, { status: 502 });
  return Response.json({
    status: result.data?.status,
    reference: result.data?.reference,
    amount: result.data?.amount ? result.data.amount / 100 : null,
    currency: result.data?.currency,
  });
}
