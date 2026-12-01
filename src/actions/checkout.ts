"use server";

import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe";
import { createPublicClient } from "@/lib/supabase/public";
import type { Course } from "@/types/course";

export async function createCheckoutSession(formData: FormData) {
  const courseId = formData.get("courseId") as string;
  if (!courseId) throw new Error("Brak courseId");

  const participantName = (formData.get("participant_name") as string | null)?.trim() ?? "";
  const email = (formData.get("email") as string | null)?.trim() ?? "";
  const pwdNumber = (formData.get("pwd_number") as string | null)?.trim() ?? "";

  if (!participantName || !email) redirect(`/kursy/${courseId}?error=missing_fields`);
  if (!/^\d{7}$/.test(pwdNumber)) redirect(`/kursy/${courseId}?error=invalid_pwd`);

  const supabase = createPublicClient();
  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("id", courseId)
    .single<Course>();

  if (!course) throw new Error("Kurs nie istnieje");

  if (course.available_seats === 0) {
    redirect(`/kursy/${courseId}?error=sold_out`);
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "pln",
          unit_amount: course.price,
          product_data: { name: course.name },
        },
      },
    ],
    payment_intent_data: {
      metadata: {
        course_id: courseId,
        participant_name: participantName,
        participant_email: email,
        pwd_number: pwdNumber,
      },
    },
    success_url: `${baseUrl}/kursy/${courseId}?success=true`,
    cancel_url: `${baseUrl}/kursy/${courseId}`,
  });

  redirect(session.url!);
}
