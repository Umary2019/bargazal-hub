import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

type Payload = {
  event?: string;
  data?: {
    reference?: string;
    status?: string;
    amount?: number;
    currency?: string;
    metadata?: { invitation_order_id?: string };
  };
};

export const Route = createFileRoute("/api/invitations/paystack/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["PAYSTACK_SECRET_KEY"];
        if (!secret) return new Response("Not configured", { status: 503 });
        const body = await request.text();
        const signature = request.headers.get("x-paystack-signature") || "";
        const expected = createHmac("sha512", secret).update(body).digest("hex");
        const left = Buffer.from(signature);
        const right = Buffer.from(expected);
        if (left.length !== right.length || !timingSafeEqual(left, right))
          return new Response("Invalid signature", { status: 401 });
        const payload = JSON.parse(body) as Payload;
        if (payload.event !== "charge.success" || payload.data?.status !== "success")
          return new Response("ok");
        if ((payload.data.currency || "NGN").toUpperCase() !== "NGN")
          return new Response("Invalid currency", { status: 400 });
        const reference = payload.data.reference;
        if (!reference) return new Response("ok");
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: order } = await supabaseAdmin
          .from("invitation_orders")
          .select("id, amount")
          .eq("paystack_reference", reference)
          .maybeSingle();
        if (!order) return new Response("Unknown reference", { status: 404 });
        if (
          payload.data.metadata?.invitation_order_id &&
          payload.data.metadata.invitation_order_id !== order.id
        )
          return new Response("Order mismatch", { status: 400 });
        const paidAmount = Number(payload.data.amount || 0) / 100;
        if (paidAmount !== Number(order.amount))
          return new Response("Amount mismatch", { status: 400 });
        await supabaseAdmin
          .from("invitation_orders")
          .update({
            status: "paid",
            payment_status: "verified",
            updated_at: new Date().toISOString(),
          })
          .eq("id", order.id);
        return new Response("ok");
      },
    },
  },
});
