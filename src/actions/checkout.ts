"use server";

import { redirect } from "next/navigation";
import { stripe } from "@/lib/stripe";
import { createPublicClient } from "@/lib/supabase/public";
import type { Course } from "@/types/course";

export async function createCheckoutSession(formData: FormData) {
  const courseId = formData.get("courseId") as string;
  if (!courseId) throw new Error("Brak courseId");

  const supabase = createPublicClient();
  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("id", courseId)
    .single<Course>();

  if (!course) throw new Error("Kurs nie istnieje");

  // Hard rule: blokuj po stronie serwera gdy brak miejsc
  if (course.available_seats === 0) {
    redirect(`/kursy/${courseId}?error=sold_out`);
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "pln",
          unit_amount: course.price,
          product_data: {
            name: course.name,
          },
        },
      },
    ],
    custom_fields: [
      {
        key: "participant_name",
        label: { type: "custom", custom: "Imię i nazwisko" },
        type: "text",
      },
    ],
    payment_intent_data: {
      metadata: { course_id: courseId },
    },
    success_url: `${baseUrl}/kursy/${courseId}?success=true`,
    cancel_url: `${baseUrl}/kursy/${courseId}`,
  });

  redirect(session.url!);
}
