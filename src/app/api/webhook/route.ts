import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendConfirmationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Brak podpisu" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Nieprawidłowy podpis" }, { status: 400 });
  }

  if (event.type !== "payment_intent.succeeded") {
    return NextResponse.json({ received: true });
  }

  const paymentIntent = event.data.object as Stripe.PaymentIntent;
  const courseId = paymentIntent.metadata.course_id;

  if (!courseId) {
    return NextResponse.json({ error: "Brak course_id w metadata" }, { status: 400 });
  }

  const supabase = createAdminClient();

  // Idempotentność: jeśli ten payment_intent już zapisany — pomiń
  const { data: existing } = await supabase
    .from("participants")
    .select("id")
    .eq("stripe_payment_intent_id", paymentIntent.id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ received: true });
  }

  // Pobierz dane uczestnika z Checkout Session
  const sessions = await stripe.checkout.sessions.list({
    payment_intent: paymentIntent.id,
    limit: 1,
  });

  const session = sessions.data[0];
  const participantEmail = session?.customer_details?.email ?? "";
  const participantName =
    session?.custom_fields?.find((f) => f.key === "participant_name")?.text
      ?.value ?? "";

  // Atomiczny dekrement — funkcja zwraca błąd jeśli available_seats = 0
  const { error: decrementError } = await supabase.rpc(
    "decrement_available_seats",
    { p_course_id: courseId }
  );

  if (decrementError) {
    console.error("Dekrement miejsc nieudany:", decrementError.message);
    return NextResponse.json({ error: "Brak wolnych miejsc" }, { status: 409 });
  }

  // Zapisz uczestnika
  const { error: insertError } = await supabase.from("participants").insert({
    course_id: courseId,
    name: participantName,
    email: participantEmail,
    stripe_payment_intent_id: paymentIntent.id,
  });

  if (insertError) {
    console.error("Zapis uczestnika nieudany:", insertError.message);
    return NextResponse.json({ error: "Błąd zapisu" }, { status: 500 });
  }

  // Pobierz dane kursu do emaila
  const { data: course } = await supabase
    .from("courses")
    .select("name, date")
    .eq("id", courseId)
    .single<{ name: string; date: string }>();

  if (course && participantEmail) {
    await sendConfirmationEmail({
      to: participantEmail,
      participantName,
      courseName: course.name,
      courseDate: course.date,
      price: paymentIntent.amount,
    });
  }

  return NextResponse.json({ received: true });
}
