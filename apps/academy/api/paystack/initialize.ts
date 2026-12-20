import type { VercelRequest, VercelResponse } from "@vercel/node";
import { randomUUID } from "node:crypto";
import { createAcademyAdminClient, getPaystackSecret } from "../../src/server/paystack-admin";

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== "POST") return response.status(405).json({ error: "Method not allowed" });

  const body = request.body as { applicationId?: unknown } | undefined;
  if (typeof body?.applicationId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.applicationId)) {
    return response.status(400).json({ error: "A valid application ID is required" });
  }

  try {
    const secret = getPaystackSecret();
    const supabase = createAcademyAdminClient();
    const authorization = request.headers.authorization;
    const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!accessToken) return response.status(401).json({ error: "Sign in before starting payment" });
    const { data: authData, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !authData.user) {
      return response.status(401).json({ error: "Your Academy session is invalid or expired" });
    }

    const { data: application, error: applicationError } = await supabase
      .from("academy_applications")
      .select("id, applicant_id, email, course_id, status, payment_status")
      .eq("id", body.applicationId)
      .maybeSingle();

    if (applicationError) throw applicationError;
    if (!application) return response.status(404).json({ error: "Application not found" });
    if (application.applicant_id !== authData.user.id) {
      return response.status(403).json({ error: "You can only pay for your own application" });
    }
    if (application.status === "rejected") {
      return response.status(409).json({ error: "Payment is unavailable for a rejected application" });
    }

    const { data: course, error: courseError } = await supabase
      .from("academy_courses")
      .select("title, fee_minor")
      .eq("id", application.course_id)
      .maybeSingle();
    if (courseError) throw courseError;
    if (!course || !Number.isSafeInteger(course.fee_minor) || course.fee_minor <= 0) {
      return response.status(409).json({ error: "The application course has no valid fee" });
    }

    const { data: completedPayment, error: paymentLookupError } = await supabase
      .from("academy_payments")
      .select("id")
      .eq("application_id", application.id)
      .eq("status", "paid")
      .maybeSingle();
    if (paymentLookupError) throw paymentLookupError;
    if (completedPayment) return response.status(409).json({ error: "This application has already been paid" });

    const { data: pendingPayment, error: pendingLookupError } = await supabase
      .from("academy_payments")
      .select("reference, authorization_url, amount_minor")
      .eq("application_id", application.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (pendingLookupError) throw pendingLookupError;
    if (pendingPayment && pendingPayment.amount_minor === course.fee_minor && pendingPayment.authorization_url) {
      return response.status(200).json({
        authorization_url: pendingPayment.authorization_url,
        reference: pendingPayment.reference,
        amount_minor: pendingPayment.amount_minor,
        course: course.title,
      });
    }
    if (pendingPayment && pendingPayment.amount_minor === course.fee_minor) {
      return response.status(409).json({ error: "Payment is already being prepared. Please retry in a moment." });
    }
    if (pendingPayment) {
      const { error: expirePaymentError } = await supabase
        .from("academy_payments")
        .update({ status: "failed" })
        .eq("reference", pendingPayment.reference)
        .eq("status", "pending");
      if (expirePaymentError) throw expirePaymentError;
    }

    const reference = `BTA-${randomUUID()}`;
    const { data: payment, error: insertError } = await supabase
      .from("academy_payments")
      .insert({
        application_id: application.id,
        reference,
        amount_minor: course.fee_minor,
        currency: "NGN",
        status: "pending",
      })
      .select("id")
      .single();
    if (insertError) throw insertError;

    const academyUrl = (process.env.ACADEMY_PUBLIC_URL ?? "https://academy.bargazalandsonstechs.me").replace(/\/+$/, "");
    const callbackUrl = `${academyUrl}/payment/callback`;
    const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: application.email,
        amount: course.fee_minor,
        reference,
        currency: "NGN",
        callback_url: callbackUrl,
        metadata: {
          academy_application_id: application.id,
          academy_course_id: application.course_id,
        },
      }),
    });
    const result = await paystackResponse.json() as {
      status?: boolean;
      message?: string;
      data?: { authorization_url?: string; reference?: string };
    };

    if (!paystackResponse.ok || !result.status || !result.data?.authorization_url ||
        result.data.reference !== reference) {
      const { error: failError } = await supabase
        .from("academy_payments")
        .update({ status: "failed" })
        .eq("id", payment.id);
      if (failError) console.error("Could not close failed Academy payment attempt", failError);
      return response.status(502).json({ error: result.message ?? "Unable to initialize payment" });
    }

    const { error: updatePaymentError } = await supabase
      .from("academy_payments")
      .update({ authorization_url: result.data.authorization_url })
      .eq("id", payment.id);
    if (updatePaymentError) throw updatePaymentError;

    const { error: updateApplicationError } = await supabase
      .from("academy_applications")
      .update({ payment_status: "pending", payment_reference: reference })
      .eq("id", application.id);
    if (updateApplicationError) throw updateApplicationError;

    return response.status(200).json({
      authorization_url: result.data.authorization_url,
      reference,
      amount_minor: course.fee_minor,
      course: course.title,
    });
  } catch (error) {
    console.error("Academy payment initialization failed", error);
    const message = error instanceof Error ? error.message : "Unable to initialize payment";
    const status = message.includes("not configured") ? 503 : 500;
    return response.status(status).json({
      error: status === 503 ? message : "Unable to initialize payment. Please try again.",
    });
  }
}
