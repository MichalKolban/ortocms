export const dynamic = "force-dynamic";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateCourse } from "@/actions/courses";
import type { Course } from "@/types/course";

async function EditForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("id", id)
    .single<Course>();

  if (!course) notFound();

  const dateLocal = new Date(course.date).toISOString().slice(0, 16);
  const priceZl = (course.price / 100).toFixed(2);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-2xl">
      <form action={updateCourse} className="flex flex-col gap-5">
        <input type="hidden" name="id" value={course.id} />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Nazwa kursu</label>
          <input
            name="name"
            type="text"
            required
            defaultValue={course.name}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Opis (opcjonalny)</label>
          <textarea
            name="description"
            rows={3}
            defaultValue={course.description ?? ""}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Data i godzina</label>
          <input
            name="date"
            type="datetime-local"
            required
            defaultValue={dateLocal}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Liczba miejsc
              <span className="ml-1 font-normal text-gray-400">
                ({course.available_seats} wolnych)
              </span>
            </label>
            <input
              name="total_seats"
              type="number"
              required
              min="1"
              defaultValue={course.total_seats}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Cena (PLN)</label>
            <input
              name="price"
              type="number"
              required
              min="1"
              step="0.01"
              defaultValue={priceZl}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
            />
          </div>
        </div>

        <input type="hidden" name="existing_image_url" value={course.image_url ?? ""} />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Zdjęcie kursu</label>
          {course.image_url && (
            <div className="relative w-full h-48 rounded-lg overflow-hidden border border-gray-200 mb-2">
              <Image
                src={course.image_url}
                alt={course.name}
                fill
                className="object-cover"
              />
            </div>
          )}
          <input
            name="image"
            type="file"
            accept="image/*"
            className="text-sm text-gray-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-gray-300 file:text-sm file:font-medium file:bg-white file:text-gray-700 hover:file:bg-gray-50"
          />
          {course.image_url && (
            <p className="text-xs text-gray-400">Zostaw puste, żeby zachować aktualne zdjęcie.</p>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 transition-colors"
          >
            Zapisz zmiany
          </button>
          <Link
            href="/admin"
            className="px-5 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Anuluj
          </Link>
        </div>
      </form>
    </div>
  );
}

type Props = {
  params: Promise<{ id: string }>;
};

export default function EdytujKursPage({ params }: Props) {
  return (
    <>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-900">
          ← Kursy
        </Link>
        <h1 className="text-2xl font-bold">Edytuj kurs</h1>
      </div>

      <Suspense fallback={<p className="text-gray-400">Ładowanie…</p>}>
        <EditForm params={params} />
      </Suspense>
    </>
  );
}
