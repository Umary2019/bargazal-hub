export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return Response.json({ error: "Payment provider is not configured" }, { status: 503 });

  const body = await request.json() as { email?: string; amount?: number; reference?: string };
  if (!body.email || !body.amount || body.amount <= 0) {
    return Response.json({ error: "Email and a positive amount are required" }, { status: 400 });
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
  if (!paystackResponse.ok) return Response.json({ error: result.message ?? "Unable to initialize payment" }, { status: 502 });
  return Response.json(result.data);
}
