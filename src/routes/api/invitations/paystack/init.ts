import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  package_id: z.enum(["digital_elegance", "royal_motion", "royal_signature_vip"]),
  email: z.string().email().optional(),
  callback_url: z.string().url().optional(),
});

const prices = { digital_elegance: 25000, royal_motion: 35000, royal_signature_vip: 60000 };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/invitations/paystack/init")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["PAYSTACK_SECRET_KEY"];
        if (!secret) return json({ error: "Online payments are not configured" }, 503);
        const parsed = schema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return json({ error: "Invalid order details" }, 400);
        const authHeader =
          request.headers.get("authorization") || request.headers.get("Authorization");
        if (!authHeader) return json({ error: "Authentication required" }, 401);
        const jwt = authHeader.replace(/^Bearer\s+/i, "");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(jwt);
        if (authError || !authData?.user) return json({ error: "Invalid or expired session" }, 401);
        const email = parsed.data.email || authData.user.email;
        if (!email) return json({ error: "An email address is required" }, 400);
        const amount = prices[parsed.data.package_id];
        const reference = `BARG-INV-${crypto.randomUUID()}`;
        const { data: order, error: orderError } = await supabaseAdmin
          .from("invitation_orders")
          .insert({
            owner_id: authData.user.id,
            package_id: parsed.data.package_id,
            amount,
            currency: "NGN",
            status: "pending_payment",
            payment_status: "pending",
            paystack_reference: reference,
            customer_email: email,
          })
          .select("id")
          .single();
        if (orderError || !order)
          return json({ error: "Could not create the invitation order" }, 500);
        const appUrl = (process.env["PUBLIC_APP_URL"] || new URL(request.url).origin).replace(
          /\/$/,
          "",
        );
        const response = await fetch("https://api.paystack.co/transaction/initialize", {
          method: "POST",
          headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            amount: amount * 100,
            currency: "NGN",
            reference,
            callback_url:
              parsed.data.callback_url ||
              `${appUrl}/invitations/dashboard?payment=complete&reference=${encodeURIComponent(reference)}`,
            metadata: {
              invitation_order_id: order.id,
              package_id: parsed.data.package_id,
              owner_id: authData.user.id,
            },
          }),
        });
        const result = (await response.json().catch(() => null)) as {
          status?: boolean;
          data?: { authorization_url?: string };
        } | null;
        if (!response.ok || !result?.status || !result.data?.authorization_url) {
          await supabaseAdmin
            .from("invitation_orders")
            .update({ status: "initialisation_failed" })
            .eq("id", order.id);
          return json({ error: "Could not start Paystack checkout" }, 502);
        }
        return json({ authorization_url: result.data.authorization_url, reference });
      },
    },
  },
});
