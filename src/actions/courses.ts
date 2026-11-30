"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";

export async function createCourse(formData: FormData) {
  const supabase = createAdminClient();

  const totalSeats = Number(formData.get("total_seats"));
  const priceGrosze = Math.round(Number(formData.get("price")) * 100);

  const { error } = await supabase.from("courses").insert({
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || null,
    date: formData.get("date") as string,
    total_seats: totalSeats,
    available_seats: totalSeats,
    price: priceGrosze,
  });

  if (error) throw new Error(error.message);

  redirect("/admin");
}

export async function updateCourse(formData: FormData) {
  const supabase = createAdminClient();

  const id = formData.get("id") as string;
  const newTotal = Number(formData.get("total_seats"));
  const priceGrosze = Math.round(Number(formData.get("price")) * 100);

  // Pobierz aktualny stan żeby wyliczyć delta miejsc
  const { data: current, error: fetchError } = await supabase
    .from("courses")
    .select("total_seats, available_seats")
    .eq("id", id)
    .single();

  if (fetchError || !current) throw new Error("Kurs nie istnieje");

  const delta = newTotal - current.total_seats;
  const newAvailable = Math.max(0, current.available_seats + delta);

  const { error } = await supabase
    .from("courses")
    .update({
      name: formData.get("name") as string,
      description: (formData.get("description") as string) || null,
      date: formData.get("date") as string,
      total_seats: newTotal,
      available_seats: newAvailable,
      price: priceGrosze,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  redirect("/admin");
}

export async function deleteCourse(formData: FormData) {
  const supabase = createAdminClient();

  const id = formData.get("id") as string;

  const { count } = await supabase
    .from("participants")
    .select("id", { count: "exact", head: true })
    .eq("course_id", id);

  if (count && count > 0) {
    redirect(`/admin?error=has_participants&course=${id}`);
  }

  const { error } = await supabase.from("courses").delete().eq("id", id);

  if (error) throw new Error(error.message);

  redirect("/admin");
}
