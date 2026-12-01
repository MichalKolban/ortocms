"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";

async function uploadImage(supabase: ReturnType<typeof createAdminClient>, file: File): Promise<string | null> {
  if (!file || file.size === 0) return null;
  const ext = file.name.split(".").pop() ?? "jpg";
  const fileName = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("course-images").upload(fileName, file);
  if (error) return null;
  const { data } = supabase.storage.from("course-images").getPublicUrl(fileName);
  return data.publicUrl;
}

function fileNameFromUrl(url: string): string {
  return url.split("/course-images/")[1] ?? "";
}

export async function createCourse(formData: FormData) {
  const supabase = createAdminClient();

  const totalSeats = Number(formData.get("total_seats"));
  const priceGrosze = Math.round(Number(formData.get("price")) * 100);
  const file = formData.get("image") as File | null;
  const imageUrl = file ? await uploadImage(supabase, file) : null;

  const { error } = await supabase.from("courses").insert({
    name: formData.get("name") as string,
    description: (formData.get("description") as string) || null,
    date: formData.get("date") as string,
    schedule: (formData.get("schedule") as string) || null,
    total_seats: totalSeats,
    available_seats: totalSeats,
    price: priceGrosze,
    image_url: imageUrl,
  });

  if (error) throw new Error(error.message);

  redirect("/admin");
}

export async function updateCourse(formData: FormData) {
  const supabase = createAdminClient();

  const id = formData.get("id") as string;
  const newTotal = Number(formData.get("total_seats"));
  const priceGrosze = Math.round(Number(formData.get("price")) * 100);
  const file = formData.get("image") as File | null;
  const existingImageUrl = formData.get("existing_image_url") as string | null;

  const { data: current, error: fetchError } = await supabase
    .from("courses")
    .select("total_seats, available_seats")
    .eq("id", id)
    .single();

  if (fetchError || !current) throw new Error("Kurs nie istnieje");

  const delta = newTotal - current.total_seats;
  const newAvailable = Math.max(0, current.available_seats + delta);

  let imageUrl: string | null = existingImageUrl || null;
  if (file && file.size > 0) {
    const newUrl = await uploadImage(supabase, file);
    if (newUrl) {
      // Usuń stare zdjęcie ze Storage
      if (existingImageUrl) {
        const oldFile = fileNameFromUrl(existingImageUrl);
        if (oldFile) await supabase.storage.from("course-images").remove([oldFile]);
      }
      imageUrl = newUrl;
    }
  }

  const { error } = await supabase
    .from("courses")
    .update({
      name: formData.get("name") as string,
      description: (formData.get("description") as string) || null,
      date: formData.get("date") as string,
      schedule: (formData.get("schedule") as string) || null,
      total_seats: newTotal,
      available_seats: newAvailable,
      price: priceGrosze,
      image_url: imageUrl,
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

  // Usuń zdjęcie ze Storage przed usunięciem kursu
  const { data: course } = await supabase
    .from("courses")
    .select("image_url")
    .eq("id", id)
    .single<{ image_url: string | null }>();

  if (course?.image_url) {
    const fileName = fileNameFromUrl(course.image_url);
    if (fileName) await supabase.storage.from("course-images").remove([fileName]);
  }

  const { error } = await supabase.from("courses").delete().eq("id", id);

  if (error) throw new Error(error.message);

  redirect("/admin");
}
