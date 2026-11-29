import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({ reference: z.string().min(12).max(120) });
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const Route = createFileRoute("/api/invitations/paystack/verify")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["PAYSTACK_SECRET_KEY"];
        if (!secret) return json({ error: "Online payments are not configured" }, 503);
        const parsed = schema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return json({ error: "Invalid payment reference" }, 400);
        const response = await fetch(
          `https://api.paystack.co/transaction/verify/${encodeURIComponent(parsed.data.reference)}`,
          {
            headers: { Authorization: `Bearer ${secret}` },
          },
        );
        const result = (await response.json().catch(() => null)) as {
          status?: boolean;
          data?: {
            status?: string;
            amount?: number;
            currency?: string;
            paid_at?: string;
            metadata?: { invitation_order_id?: string };
          };
        } | null;
        if (!response.ok || !result?.status || !result.data)
          return json({ status: "unknown" }, 502);
        if (result.data.status !== "success")
          return json({ status: result.data.status || "unknown" });
        if ((result.data.currency || "NGN").toUpperCase() !== "NGN")
          return json({ error: "Invalid payment currency" }, 400);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: order, error } = await supabaseAdmin
          .from("invitation_orders")
          .select("id, amount, paystack_reference, status")
          .eq("paystack_reference", parsed.data.reference)
          .maybeSingle();
        if (error || !order) return json({ error: "Payment order not found" }, 404);
        if (
          result.data.metadata?.invitation_order_id &&
          result.data.metadata.invitation_order_id !== order.id
        ) {
          return json({ error: "Payment order mismatch" }, 400);
        }
        const paidAmount = Number(result.data.amount || 0) / 100;
        if (paidAmount !== Number(order.amount))
          return json({ error: "Payment amount mismatch" }, 400);
        if (order.status !== "paid") {
          const { error: updateError } = await supabaseAdmin
            .from("invitation_orders")
            .update({
              status: "paid",
              payment_status: "verified",
              approval_status: "pending",
              updated_at: new Date().toISOString(),
            })
            .eq("id", order.id);
          if (updateError) return json({ error: "Could not record verified payment" }, 500);
        }
        return json({
          status: "success",
          reference: parsed.data.reference,
          amount: paidAmount,
          alreadyRecorded: order.status === "paid",
        });
      },
    },
  },
});
